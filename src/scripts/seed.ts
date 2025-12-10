import { connectDB } from '../db';
import { UserModel } from '../models/user.model';
import { MovieModel } from '../models/movie.model';
import { TVShowModel } from '../models/tvshow.model';
import { MyListModel } from '../models/mylist.model';

async function seed() {
  await connectDB();

  await UserModel.deleteMany({});
  await MovieModel.deleteMany({});
  await TVShowModel.deleteMany({});
  await MyListModel.deleteMany({});

  const user = await UserModel.create({ username: 'alice', preferences: { favoriteGenres: ['Drama'], dislikedGenres: [] }, watchHistory: [] });

  const m1 = await MovieModel.create({ title: 'Fast Action', description: 'Action movie', genres: ['Action'], releaseDate: new Date(), director: 'Dir', actors: ['A', 'B'] });
  const m2 = await MovieModel.create({ title: 'Love Story', description: 'Romance', genres: ['Romance'], releaseDate: new Date(), director: 'Dir2', actors: ['C'] });

  const t1 = await TVShowModel.create({ title: 'Sci Show', description: 'SciFi', genres: ['SciFi'], episodes: [] });

  await MyListModel.create({ userId: user._id.toString(), items: [ { contentId: m1._id.toString(), type: 'movie', addedAt: new Date() } ] });

  console.log('Seeded');
  process.exit(0);
}

seed().catch(console.error);
