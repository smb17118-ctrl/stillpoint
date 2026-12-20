import { fit } from "./fit.ts";
import { classicalGrid } from "./grid.ts";
import { select } from "./select.ts";

classicalGrid();
fit(process.argv[2]);
select();
// The validation smoke fixture is regenerated separately from held-out study outputs.
await import("./fixture.ts");
