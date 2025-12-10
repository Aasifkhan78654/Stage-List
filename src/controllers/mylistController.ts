import { Request, Response } from "express";
import { MyListModel, MyListDocument, MyListItem } from "../models/mylist.model";

/* -------------------------------------------------------
 * Custom Types
 * -----------------------------------------------------*/
interface AddToMyListBody {
  userId: string | undefined;
  contentId: string;
  type: "movie" | "tvshow";
}

interface RemoveFromMyListParams {
  contentId: string;
  userId?: string;
}

interface ListQuery {
  userId?: string;
  page?: string;
  limit?: string;
}

/* -------------------------------------------------------
 * ADD TO MY LIST
 * -----------------------------------------------------*/
export async function addToMyList(
  req: Request<{}, {}, AddToMyListBody>,
  res: Response
) {
  try {
    const userId = req.header("x-user-id") || req.body.userId;
    const { contentId, type } = req.body;

    // Basic validation
    if (!userId || !contentId || !type) {
      return res.status(400).json({
        error: "userId, contentId and type are required"
      });
    }

    // Runtime validation - ensures TS enum works in actual JS execution
    const allowedTypes = ["movie", "tvshow"] as const;
    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        error: "Invalid type. Allowed values are: movie, tvshow"
      });
    }

    // Check if item already exists
    const exists = await MyListModel.exists({
      userId,
      "items.contentId": contentId
    });

    if (!exists) {
      try {
        // Insert only if not exists
        await MyListModel.findOneAndUpdate(
          { userId },
          {
            $push: {
              items: {
                contentId,
                type,
                addedAt: new Date()
              } as MyListItem
            }
          },
          {
            upsert: true,
            runValidators: true, // IMPORTANT for enum validation
            new: true
          }
        );
      } catch (err: any) {
        // Handles wrong enum values OR validation failure
        if (err.name === "ValidationError") {
          return res.status(400).json({
            error: "Validation failed: type must be 'movie' or 'tvshow'"
          });
        }
        throw err;
      }
    }

    // Get updated list count
    const updatedDoc = await MyListModel.findOne(
      { userId },
      { items: 1 }
    ).lean();

    return res.status(200).json({
      success: true,
      listSize: updatedDoc?.items.length ?? 0,
      alreadyExists: !!exists
    });

  } catch (err) {
    console.error("AddToMyList Error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}


/* -------------------------------------------------------
 * REMOVE FROM LIST
 * -----------------------------------------------------*/
export async function removeFromMyList(
  req: Request<RemoveFromMyListParams>,
  res: Response
) {
  try {
    const userId = req.header("x-user-id") || req.params.userId;
    const { contentId } = req.params;

    if (!userId || !contentId) {
      return res
        .status(400)
        .json({ error: "userId and contentId required" });
    }

    const updated = await MyListModel.findOneAndUpdate<MyListDocument>(
      { userId },
      { $pull: { items: { contentId } } },
      { new: true }
    ).lean();

    return res.status(200).json({
      success: true,
      listSize: updated?.items.length ?? 0,
    });
  } catch (err) {
    console.error("RemoveFromMyList Error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

/* -------------------------------------------------------
 * LIST ITEMS (Paginated)
 * Optimized → Uses $slice + aggregation
 * -----------------------------------------------------*/
export async function listMyItems(
  req: Request<{}, {}, {}, ListQuery>,
  res: Response
) {
  try {
    const userId = req.header("x-user-id") || req.query.userId;

    if (!userId) {
      return res.status(400).json({ error: "userId required" });
    }

    const page = Math.max(1, parseInt(req.query.page ?? "1", 10));
    const limit = Math.max(
      1,
      Math.min(100, parseInt(req.query.limit ?? "20", 10))
    );
    const skip = (page - 1) * limit;

    const results = await MyListModel.aggregate([
      { $match: { userId } },
      {
        $project: {
          total: { $size: "$items" },
          items: { $slice: ["$items", skip, limit] },
        },
      },
    ]);

    const data = results[0] || { items: [], total: 0 };

    return res.status(200).json({
      page,
      limit,
      total: data.total,
      items: data.items,
    });
  } catch (err) {
    console.error("ListMyItems Error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
