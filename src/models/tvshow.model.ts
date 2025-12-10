import { Schema, model } from 'mongoose';

const EpisodeSchema = new Schema({
  episodeNumber: Number,
  seasonNumber: Number,
  releaseDate: Date,
  director: String,
  actors: [String]
});

const TVShowSchema = new Schema({
  title: String,
  description: String,
  genres: [String],
  episodes: [EpisodeSchema]
});

export const TVShowModel = model('TVShow', TVShowSchema);
