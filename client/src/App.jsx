// ************** THIS IS YOUR APP'S ENTRY POINT. CHANGE THIS FILE AS NEEDED. **************
// ************** DEFINE YOUR REACT COMPONENTS in ./components directory **************
import './stylesheets/App.css';
import Phreddit from './components/phreddit.jsx';
import { PhredditProvider } from './components/PhredditContext.jsx';

function App() {
  return (
    <PhredditProvider>
      <section className="phreddit">
        <Phreddit />
      </section>
    </PhredditProvider>
  );
}

export default App;
