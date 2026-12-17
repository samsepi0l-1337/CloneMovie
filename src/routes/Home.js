import React from 'react';
import axios from 'axios';
import Movie from '../components/Movie';
import './Home.css';

class Home extends React.Component {
  state = { movies: null, failed: false };

  async componentDidMount() {
    this.request = new AbortController();
    const { signal } = this.request;
    try {
      const { data } = await axios.get(
        'https://yts.lt/api/v2/list_movies.json?sort_by=rating',
        { signal },
      );
      const payload = data?.data;
      const movies = Array.isArray(payload?.movies) ? payload.movies : null;
      if (!movies && payload?.movie_count !== 0) throw new Error('Invalid movie list');
      if (!signal.aborted) this.setState({ movies: movies ?? [] });
    } catch {
      if (!signal.aborted) this.setState({ failed: true });
    }
  }

  componentWillUnmount() {
    this.request.abort();
  }

  render() {
    const { movies, failed } = this.state;
    return (
      <section className='container'>
        {failed ? <p role='alert'>Could not load movies.</p> : !movies ? (
          <div className='loader'><span className='loader__text'>Loading...</span></div>
        ) : movies.length ? (
          <div className='movies'>
            {movies.map(({ id, year, title, summary, medium_cover_image, genres }) => (
              <Movie key={id} id={id} year={year} title={title} summary={summary}
                poster={medium_cover_image} genres={genres} />
            ))}
          </div>
        ) : <p role='status'>No movies found.</p>}
      </section>
    );
  }
}

export default Home;
