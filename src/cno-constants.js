#!/usr/bin/env node
/**
# [cno-constants.js](src/cno-constants.js)
> Standard numeric and mathematical constants.

Author: Anadian

Code license: MIT
```
	Copyright 2025 Anadian
	Permission is hereby granted, free of charge, to any person obtaining a copy of this 
software and associated documentation files (the "Software"), to deal in the Software 
without restriction, including without limitation the rights to use, copy, modify, 
merge, publish, distribute, sublicense, and/or sell copies of the Software, and to 
permit persons to whom the Software is furnished to do so, subject to the following 
conditions:
	The above copyright notice and this permission notice shall be included in all copies 
or substantial portions of the Software.
	THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, 
INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A 
PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT 
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF 
CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE 
OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```
Documentation License: [![Creative Commons License](https://i.creativecommons.org/l/by-sa/4.0/88x31.png)](http://creativecommons.org/licenses/by-sa/4.0/)
> The source-code comments and documentation are written in [GitHub Flavored Markdown](https://github.github.com/gfm/).

*/

//# Dependencies
	//## Internal
	//## Standard
	//## External
	import * as MathJS from 'mathjs';
//# Constants
const FILENAME = 'cno-constants.js';

export const PI = 3.14159265358979323;
export const HALF_PI = PI / 2;
export const QUARTER_PI = PI / 4;
export const TAU = MathJS.tau || ( 2 * PI );
export const E = MathJS.E || 2.718281828459045;
export const PHI = MathJS.phi || 1.618033988749895;
export const I = MathJS.i;
export const SQRT2 = Math.sqrt( 2 );
export const SQRT3 = Math.sqrt( 3 );
export const SQRT1_2 = SQRT2 / 2;
export const SQRT1_3 = SQRT3 / 3;
export const DEG_TO_RAD = ( PI / 180.0 );
export const RAD_TO_DEG = ( 180.0 / PI );
export const C = 299792458;

const NAMESPACE = {};
Object.defineProperties( NAMESPACE, {
	PI: {
		value: PI,
		enumerable: true
	},
	HALF_PI: {
		value: HALF_PI,
		enumerable: true
	},
	QUARTER_PI: {
		value: QUARTER_PI,
		enumerable: true
	},
	TAU: {
		value: TAU,
		enumerable: true
	},
	E: {
		value: E,
		enumerable: true
	},
	PHI: {
		value: PHI,
		enumerable: true
	},
	I: {
		value: I,
		enumerable: true
	},
	SQRT2: {
		value: SQRT2,
		enumerable: true
	},
	SQRT3: {
		value: SQRT3,
		enumerable: true
	},
	SQRT1_2: {
		value: SQRT1_2,
		enumerable: true
	},
	SQRT1_3: {
		value: SQRT1_3,
		enumerable: true
	},
	DEG_TO_RAD: {
		value: DEG_TO_RAD,
		enumerable: true
	},
	RAD_TO_DEG: {
		value: RAD_TO_DEG,
		enumerable: true
	},
	C: {
		value: C,
		enumerable: true
	}
} );
//## Errors

//# Global Variables
/**## Functions*/

export { NAMESPACE as default };

// cno-constants.js EOF

