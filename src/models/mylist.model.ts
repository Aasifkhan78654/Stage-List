import mongoose, { Document, Schema } from "mongoose";

export interface MyListItem {
  contentId: string;
  type: "movie" | "tvshow";
  addedAt: Date;
}

export interface MyListDocument extends Document {
  userId: string;
  items: MyListItem[];
}

const MyListSchema = new Schema<MyListDocument>({
  userId: { type: String, required: true, index: true },
  items: [
    {
      contentId: { type: String, required: true },
      type: { type: String, enum: ["movie", "tvshow"], required: true },
      addedAt: { type: Date, default: Date.now },
    },
  ],
});

export const MyListModel = mongoose.model<MyListDocument>(
  "MyList",
  MyListSchema
);
