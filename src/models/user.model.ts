import { Schema, model } from 'mongoose';

type Genre = 'Action' | 'Comedy' | 'Drama' | 'Fantasy' | 'Horror' | 'Romance' | 'SciFi';

const WatchHistorySchema = new Schema({
  contentId: { type: String, required: true },
  watchedOn: { type: Date, required: true },
  rating: { type: Number }
});

const UserSchema = new Schema({
  username: { type: String, required: true, unique: true },
  preferences: {
    favoriteGenres: [{ type: String }],
    dislikedGenres: [{ type: String }]
  },
  watchHistory: [WatchHistorySchema]
});

export const UserModel = model('User', UserSchema);
