import { Schema, model } from 'mongoose';

const MovieSchema = new Schema({
  title: String,
  description: String,
  genres: [String],
  releaseDate: Date,
  director: String,
  actors: [String]
});

export const MovieModel = model('Movie', MovieSchema);
