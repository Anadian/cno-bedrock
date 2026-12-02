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
	import { deepStrictEqual, strictEqual, assertExpectedError } from './cno-assert.js';
	import TestNS from './cno-test-matrix.js';
	import Tree, { Tree as TreeNamed, addSizes } from './cno-tree.js';
	//## Standard
	//## External

//# Constants
const FILENAME = 'cno-tree.test.js';
//## Errors

//# Global Variables
/**## Functions*/
TestNS.test( 'usage-test', function( t ){
	deepStrictEqual( TreeNamed, Tree );
	deepStrictEqual( addSizes( 1, 2 ), 3 );
	deepStrictEqual( addSizes( 1n, 2 ), 3n );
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
	// Generic aggregation and serialisation.
	var generic = new Tree();
	generic.addChild( { size: 10, unixType: 'file' } );
	generic.addChild( { size: 20, unixType: 'directory' } );
	generic.aggregate();
	deepStrictEqual( generic.totalSize, 30 );
	deepStrictEqual( generic.fileCount, 1 );
	deepStrictEqual( generic.directoryCount, 1 );
	var serialised = generic.serialise();
	deepStrictEqual( serialised.children.length, 2 );
} );
TestNS.test( 'assertTree', function( t ){
	// Throws (with an `AggregateError` when multiple properties are invalid) for non-trees.
	var error;
	try{
		Tree.assertTree( {} );
	} catch( caught ){
		error = caught;
	}
	deepStrictEqual( error instanceof AggregateError, true );
	deepStrictEqual( error.errors.length, 2 ); // Not a Tree, and no `childrenArray`.
	// A `Tree` with a non-`Tree` sibling is invalid; a lone error is thrown directly rather than aggregated.
	var tree = new Tree();
	tree.previousObject = {};
	try{
		Tree.assertTree( tree );
	} catch( caught ){
		error = caught;
	}
	deepStrictEqual( error instanceof AggregateError, false );
	deepStrictEqual( error.message.startsWith( 'previousObject is defined but not an instance of Tree' ), true );
	// A `Tree` with a non-`Tree` `nextObject` is invalid.
	var tree2 = new Tree();
	tree2.nextObject = {};
	try{
		Tree.assertTree( tree2 );
	} catch( caught ){
		error = caught;
	}
	deepStrictEqual( error instanceof AggregateError, false );
	deepStrictEqual( error.message.startsWith( 'nextObject is defined but not an instance of Tree' ), true );
	// A bare `Tree` is valid, and `assertTree` returns `undefined` rather than throwing.
	deepStrictEqual( Tree.assertTree( new Tree() ), undefined );
	deepStrictEqual( Tree.isTree( new Tree() ), true );
} );
TestNS.test( 'processAsync', async function( t ){
	var root = new Tree();
	root.addChild( { name: 'child' } );
	var child = root.getChild( 0 );
	var calls = [];
	root.processSelf = async function(){
		calls.push( 'root' );
		return this;
	};
	child.processSelf = async function(){
		calls.push( 'child' );
		return this;
	};
	var result = await root.processAsync( { recursive: true } );
	deepStrictEqual( result, root );
	deepStrictEqual( calls, [ 'root', 'child' ] );
	// `noop` does not process anything.
	calls = [];
	await root.processAsync( { noop: true } );
	deepStrictEqual( calls, [] );
	// `maxDepth` limits descent.
	calls = [];
	await root.processAsync( { recursive: true, maxDepth: 0 } );
	deepStrictEqual( calls, [ 'root' ] );
	// Invalid options throw synchronously.
	var threw = false;
	try{
		root.processAsync( { maxDepth: '1' } );
	} catch( error ){
		threw = true;
		deepStrictEqual( error.code, 'ERR_INVALID_ARG_TYPE' );
	}
	deepStrictEqual( threw, true );
} );
TestNS.test( 'removeChild', function( t ){
	// Removing a middle child relinks its neighbours around it.
	var tree = new Tree();
	tree.addChild( { a: 1 } );
	tree.addChild( { b: 2 } );
	tree.addChild( { c: 3 } );
	var first = tree.getChild( 0 );
	var second = tree.getChild( 1 );
	var third = tree.getChild( 2 );
	deepStrictEqual( tree.removeChild( 1 ), 2 );
	deepStrictEqual( strictEqual( first.nextObject, third ) ?? true, true );
	deepStrictEqual( strictEqual( third.previousObject, first ) ?? true, true );
	deepStrictEqual( second.parentObject, undefined );
	deepStrictEqual( second.nextObject, undefined );
	deepStrictEqual( second.previousObject, undefined );
	// Removing the first and last children links correctly too.
	deepStrictEqual( tree.removeChild( 0 ), 1 );
	deepStrictEqual( third.previousObject, undefined );
	deepStrictEqual( tree.removeChild( 0 ), 0 );
	// Non-integer and out-of-range indices are no-ops.
	deepStrictEqual( tree.removeChild( -1 ), 0 );
	deepStrictEqual( tree.removeChild( 1.5 ), 0 );
	deepStrictEqual( tree.removeChild( 0 ), 0 );
} );

// cno-tree.test.js EOF

