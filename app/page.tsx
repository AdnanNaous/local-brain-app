import Boarder from './boarder';
import { getChatGPTUser, chatGPTSignInPath, chatGPTSignOutPath } from './chatgpt-auth';
export const dynamic='force-dynamic';
export default async function Page(){const user=await getChatGPTUser();return <Boarder user={user?{id:user.userId,name:user.displayName}:null} signIn={chatGPTSignInPath('/')} signOut={chatGPTSignOutPath('/')} />;}
