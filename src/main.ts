import './ui/styles.css';
import { mountAbzarakApp } from './ui/app';

const appEl = document.getElementById('app');
if (appEl) {
  mountAbzarakApp(appEl);
}
