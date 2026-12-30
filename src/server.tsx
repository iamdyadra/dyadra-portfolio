import { renderToString } from 'react-dom/server';
import { App } from './App';
import { konten } from './content';

export const isi = () => renderToString(<App />);
export const situs = konten.situs;
