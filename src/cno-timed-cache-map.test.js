#!/usr/bin/env node
/**
# [cno-timed-cache-map.test.js](src/cno-timed-cache-map.test.js)
> Tests for [cno-timed-cache-map](src/cno-timed-cache-map.js).

Author: Anadian

Code license: MIT
```
	Copyright 2026 Anadian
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
	import { deepStrictEqual } from './cno-assert.js';
	import TestNS from './cno-test-matrix.js';
	import TimedCacheMap from './cno-timed-cache-map.js';
	//## Standard
	//## External

//# Constants
const FILENAME = 'cno-timed-cache-map.test.js';
//## Errors

//# Global Variables
/**## Functions*/
TestNS.test( 'usage-test', function( t ){
	var tcm = new TimedCacheMap( { logFunction: t.diagnostic } );
	tcm.set( 'a', 1 );
	console.log( 'tcm.get: %d', tcm.get( 'a' ) );
	console.log( 'tcm: %s', tcm.insp( { showHidden: true } ) );
	console.log( tcm.size );
	console.log( "%o", TimedCacheMap.prototype );
} );

// cno-timed-cache-map.test.js EOF

