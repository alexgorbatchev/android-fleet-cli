import type { IFleetApi, ResponseFactory } from "../../types";
import { createFleetApi } from "../createFleetApi";

/** A client of a server that gives `answer` to everything. It notes every request as "METHOD url body". */
export function factory_api(answer: ResponseFactory, asked: string[] = []): IFleetApi {
  return createFleetApi(async (url, init) => {
    asked.push(`${init?.method} ${url} ${init?.body ?? ""}`.trim());
    return answer();
  });
}
