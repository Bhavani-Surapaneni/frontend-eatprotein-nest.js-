/**
 * Shared helper for the sync listeners (sync.ts, sync-ops.ts).
 *
 * The panel's components dispatch plain reducer actions that update Redux at
 * once; a listener then makes the matching API call. On success the list is
 * reloaded (so new rows get their real ids); on failure the error is shown and
 * the list is reloaded, which undoes the local change.
 */
import { createListenerMiddleware, type AnyAction, type AsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { dataUrlToFile } from "./client";

export const syncMiddleware = createListenerMiddleware();

export type ListenerApi = { dispatch: (a: any) => any; getState: () => any };

export function on<P>(
  actionCreator: { match: (a: any) => boolean; type: string } & ((...args: any[]) => { payload: P }),
  effect: (payload: P, api: ListenerApi) => Promise<unknown>,
  opts: { reload: AsyncThunk<any, any, any>; done?: string; reloadOnSuccess?: boolean },
) {
  syncMiddleware.startListening({
    actionCreator: actionCreator as any,
    effect: async (action: AnyAction, api) => {
      try {
        await effect(action.payload as P, api as unknown as ListenerApi);
        if (opts.done) toast.success(opts.done);
        if (opts.reloadOnSuccess !== false) api.dispatch(opts.reload(undefined) as any);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not save");
        api.dispatch(opts.reload(undefined) as any);
      }
    },
  });
}

/** For actions the API cannot do: says so and reloads, which undoes the local change. */
export function unsupported(actionCreator: any, reload: AsyncThunk<any, any, any>, message: string) {
  on(actionCreator, async () => {
    throw new Error(message);
  }, { reload });
}

/** Uploads an image picked in the UI (a data: URL); remote URLs are left alone. */
export async function maybeUpload(upload: (id: string, f: File) => Promise<unknown>, id: string, image?: string) {
  const file = image ? dataUrlToFile(image, id) : null;
  if (file) await upload(id, file);
}
