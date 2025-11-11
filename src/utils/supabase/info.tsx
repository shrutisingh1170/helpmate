/* Supabase config now reads from environment variables.
	Do not commit real secrets. Put credentials in a local `.env` file
	or export as environment variables. Example variables:
	VITE_SUPABASE_PROJECT_ID and VITE_SUPABASE_ANON_KEY
*/

export const projectId = (import.meta as any).VITE_SUPABASE_PROJECT_ID as string;
export const publicAnonKey = (import.meta as any).VITE_SUPABASE_ANON_KEY as string;