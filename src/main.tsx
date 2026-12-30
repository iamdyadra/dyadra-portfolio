import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { mulaiIntroAwal } from './intro/intro';

const akar = document.getElementById('root')!;
if (akar.firstElementChild) hydrateRoot(akar, <App />);
else createRoot(akar).render(<App />);
mulaiIntroAwal();
