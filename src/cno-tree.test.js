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
	import { deepStrictEqual, strictEqual } from './cno-assert.js';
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
	deepStrictEqual( Tree.isTree( tree ), true );
	var child_object = {
		a:'yo'
	};
	deepStrictEqual( tree.addChild( child_object ), 0 );
	deepStrictEqual( tree.countChildren(), 1 );
	var child = tree.getChild( 0 );
	deepStrictEqual( child.a, 'yo' ); // Non-Tree children are wrapped in a node but keep their properties.
	strictEqual( child.parentObject, tree );
	deepStrictEqual( Tree.isTree( child ), true );
	// Sibling linking
	deepStrictEqual( tree.addChild( { b:'sup' } ), 1 );
	deepStrictEqual( tree.countChildren(), 2 );
	strictEqual( tree.getChild( 1 ).previousObject, child );
	strictEqual( child.nextObject, tree.getChild( 1 ) );
	// Unlinking
	deepStrictEqual( tree.removeChild( 0 ), 1 );
	strictEqual( child.parentObject, undefined );
	strictEqual( child.nextObject, undefined );
	strictEqual( tree.getChild( 0 ).previousObject, undefined );
	deepStrictEqual( tree.getChild( 0 ).b, 'sup' );
	deepStrictEqual( tree.countChildren(), 1 );
	// Out-of-range removal is a no-op
	deepStrictEqual( tree.removeChild( 5 ), 1 );
	deepStrictEqual( Tree.isTree( {} ), false );
	deepStrictEqual( Tree.isTree( null ), false );
	// Root
	/*var root = new Root();
	deepStrictEqual( root.name, '[root]' );
	deepStrictEqual( Tree.isTree( root._tree ), true );*/
} );

// cno-tree.test.js EOF

