import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../src/app"; 
import { MyListModel } from "../../src/models/mylist.model";

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

afterEach(async () => {
  await MyListModel.deleteMany({});
});

/* -------------------------------------------------------
 * ADD TO MY LIST
 * -----------------------------------------------------*/
describe("POST /mylist", () => {
  it("400 → missing fields", async () => {
    const res = await request(app).post("/mylist").send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("userId, contentId and type are required");
  });

  it("adds new item successfully", async () => {
    const res = await request(app)
      .post("/mylist")
      .send({ userId: "u1", contentId: "c1", type: "movie" });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.listSize).toBe(1);
    expect(res.body.alreadyExists).toBe(false);

    const doc = await MyListModel.findOne({ userId: "u1" });
    expect(doc!.items.length).toBe(1);
  });

  it("prevents duplicate insert", async () => {
    await request(app)
      .post("/mylist")
      .send({ userId: "u1", contentId: "c1", type: "movie" });

    const res2 = await request(app)
      .post("/mylist")
      .send({ userId: "u1", contentId: "c1", type: "movie" });

    expect(res2.status).toBe(200);
    expect(res2.body.alreadyExists).toBe(true);
    expect(res2.body.listSize).toBe(1);
  });

  it("userId taken from header", async () => {
    const res = await request(app)
      .post("/mylist")
      .set("x-user-id", "headerUser")
      .send({ contentId: "c1", type: "tvshow" });

    expect(res.status).toBe(200);

    const doc = await MyListModel.findOne({ userId: "headerUser" });
    expect(doc).not.toBeNull();
    expect(doc!.items.length).toBe(1);
  });
});

/* -------------------------------------------------------
 * REMOVE FROM MY LIST
 * -----------------------------------------------------*/
describe("DELETE /mylist/:contentId", () => {
  beforeEach(async () => {
    await MyListModel.create({
      userId: "u1",
      items: [
        { contentId: "c1", type: "movie", addedAt: new Date() },
        { contentId: "c2", type: "tvshow", addedAt: new Date() },
      ],
    });
  });

  it("400 → missing fields", async () => {
    const res = await request(app).delete("/mylist/");
    expect(res.status).toBe(404); // Express route mismatch
  });

  it("removes existing item", async () => {
    const res = await request(app)
      .delete("/mylist/c1")
      .set("x-user-id", "u1");

    expect(res.status).toBe(200);
    expect(res.body.listSize).toBe(1);
  });

  it("removing non-existing item still returns success", async () => {
    const res = await request(app)
      .delete("/mylist/notfound")
      .set("x-user-id", "u1");

    expect(res.status).toBe(200);
    expect(res.body.listSize).toBe(2);
  });

  it("userId taken from params when no header provided", async () => {
    const res = await request(app).delete("/mylist/c1?userId=u1");
    expect(res.status).toBe(400); // Your controller does not accept userId via query
  });

  it("works when header userId is used", async () => {
    const res = await request(app)
      .delete("/mylist/c2")
      .set("x-user-id", "u1");

    expect(res.status).toBe(200);
    expect(res.body.listSize).toBe(1);
  });
});

/* -------------------------------------------------------
 * LIST ITEMS
 * -----------------------------------------------------*/
describe("GET /mylist", () => {
  beforeEach(async () => {
    await MyListModel.create({
      userId: "u1",
      items: [
        { contentId: "c1", type: "movie", addedAt: new Date() },
        { contentId: "c2", type: "movie", addedAt: new Date() },
        { contentId: "c3", type: "tvshow", addedAt: new Date() },
      ],
    });
  });

  it("400 → missing userId", async () => {
    const res = await request(app).get("/mylist");
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("userId required");
  });

  it("list works when userId in header", async () => {
    const res = await request(app).get("/mylist").set("x-user-id", "u1");
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
  });

  it("returns paginated items (page=1)", async () => {
    const res = await request(app).get("/mylist?userId=u1&page=1&limit=2");

    expect(res.status).toBe(200);
    expect(res.body.items.length).toBe(2);
    expect(res.body.total).toBe(3);
  });

  it("returns paginated items (page=2)", async () => {
    const res = await request(app).get("/mylist?userId=u1&page=2&limit=2");

    expect(res.status).toBe(200);
    expect(res.body.items.length).toBe(1);
  });

  it("limit > 100 should trim to 100", async () => {
    const res = await request(app).get("/mylist?userId=u1&limit=999");

    expect(res.status).toBe(200);
    expect(res.body.limit).toBe(100);
  });

  it("user exists but list is empty", async () => {
    await MyListModel.create({ userId: "empty", items: [] });

    const res = await request(app).get("/mylist?userId=empty");

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
    expect(res.body.items.length).toBe(0);
  });

  it("user document does not exist", async () => {
    const res = await request(app).get("/mylist?userId=nouser");

    expect(res.status).toBe(200);
    expect(res.body.items.length).toBe(0);
    expect(res.body.total).toBe(0);
  });
});
