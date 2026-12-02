#!/usr/bin/env node
/**
# [lib.js](src/lib.js)
> `cno-bedrock`: micropackage: a test bed for various small pieces of reusable code.

Author: Anadian

Code license: MIT
```
	Copyright 2024 Anadian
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
	import Time from './cno-time.js';
	import Utility from './cno-utility.js';
	import NOOP from './cno-noop.js';
	import deriveOptions from './cno-options.js';
	import Assert from './cno-assert.js';
	import Math from './cno-math.js';
	import Tree from './cno-tree.js';
	import * as TreeNS from './cno-tree.js';
	import Files from './cno-files.js';
	import Bytes from './cno-bytes.js';
	//## Standard
	//## External

//# Constants
const FILENAME = 'lib.js';
//## Errors

//# Global Variables
/**## Functions*/

// Exports

const NAMESPACE = { ...Time, ...Utility, ...NOOP, ...Math, ...Assert, ...Files, ...Bytes };
Object.defineProperties( NAMESPACE, {
	time: {
		value: Time,
		enumerable: true
	},
	utility: {
		value: Utility,
		enumerable: true
	},
	noop: {
		value: NOOP,
		enumerable: true
	},
	assert: {
		value: Assert,
		enumerable: true
	},
	math: {
		value: Math,
		enumerable: true
	},
	Tree: {
		value: Tree,
		enumerable: true
	},
	tree: {
		value: TreeNS,
		enumerable: true
	},
	files: {
		value: Files,
		enumerable: true
	},
	bytes: {
		value: Bytes,
		enumerable: true
	},
	deriveOptions: {
		value: deriveOptions,
		enumerable: true
	}
} );

export { NAMESPACE as default };
export * from './cno-time.js';
export * from './cno-utility.js';
export * from './cno-noop.js';
export * from './cno-options.js';
export * from './cno-assert.js';
export * as math from './cno-math.js';
export * from './cno-tree.js';
export * from './cno-files.js';
export * from './cno-bytes.js';

// lib.js EOF

