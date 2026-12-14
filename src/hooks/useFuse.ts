import type { IFuseOptions } from "fuse.js";
import Fuse from "fuse.js";

export const useFuse = <T = unknown>(
  list: T[],
  search: string,
  opts: IFuseOptions<T>,
) => {
  const fuse = new Fuse<T>(list, opts);

  const result = search ? fuse.search(search).map((e) => e.item) : list;
  return result;
};
