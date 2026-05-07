#!/usr/bin/env node
/**
# [cno-tree.test.js](src/cno-tree.test.js)
> Tests for [cno-tree](src/cno-tree.js).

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
	import Tree from './cno-tree.js';
	//## Standard
	//## External

//# Constants
const FILENAME = 'cno-tree.test.js';
//## Errors

//# Global Variables
/**## Functions*/
TestNS.test( 'usage-test', function( t ){
	var tree = new Tree();
	//console.log( "tree.insp: %s", tree.insp( { showHidden: true } ) );
	//console.log( "Map.prototype: %o", Map.prototype );
	var child_object = {
		a:'yo'
	};
	console.log( 'tree.addChild: %d', tree.addChild( child_object ) );
	console.log( 'tree.getChild( 0 ): %o', tree.getChild( 0 ) );
	console.log( 'tree.countChildren(): %d', tree.countChildren() );
	console.log( 'tree.removeChild( 0 ): %d', tree.removeChild( 0 ) );
	console.log( 'tree.getChild( 0 ): %o', tree.getChild( 0 ) );
	console.log( 'tree.countChildren(): %d', tree.countChildren() );
} );

// cno-tree.test.js EOF

