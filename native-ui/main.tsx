import { createRoot } from 'react-dom/client';
import Boarder from '../app/boarder';
import '../app/workspace-styles';

createRoot(document.getElementById('root')!).render(
  <Boarder user={null} signIn="" signOut="" localOnly />,
);
