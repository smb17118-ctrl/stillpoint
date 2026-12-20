import {classicalGrid} from './grid.ts';
import {fit} from './fit.ts';
import {select} from './select.ts';
classicalGrid();
fit(process.argv[2]);
select();
