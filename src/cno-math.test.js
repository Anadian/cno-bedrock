#!/usr/bin/env node
/**
# [cno-math.test.js](src/cno-math.test.js)
> Tests for [`cno-math`](src/cno-math.js).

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
	import defaultExport from './cno-math.js';
	import * as namespaceExport from './cno-math.js';
	import TestNS from './cno-test-matrix.js';
	import AssertNS from './cno-assert.js';
	import { inspThis } from './cno-utility.js';
	//## Standard
	//## External

//# Constants
const FILENAME = 'cno-math.test.js';

//## Errors

//# Global Variables
/**## Functions*/
TestNS.test( 'bitRotateLeft', async function( t ){
	//console.error( inspThis.call( defaultExport ) );
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.bitRotateLeft } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.bitRotateLeft } );
	tm.addCondition( {
		name: '8-bit-shift',
		success: true,
		args: [ 8, 0b1000_0001, 1 ],
		expected: 0b0000_0011
	} );
	await tm.run();
} );
TestNS.test( 'bitRotateRight', async function( t ){
	//console.error( inspThis.call( defaultExport ) );
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.bitRotateRight } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.bitRotateRight } );
	tm.addCondition( {
		name: '8-bit-shift',
		success: true,
		args: [ 8, 0b1000_0001, 1 ],
		expected: 0b1100_0000
	} );
	await tm.run();
} );
TestNS.test( 'clamp', async function( t ){
	//console.error( inspThis.call( defaultExport ) );
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.clamp } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.clamp } );
	tm.addCondition( {
		name: 'safe',
		success: true,
		args: [ 3, 1, 5 ],
		expected: 3
	} );
	tm.addCondition( {
		name: 'over',
		success: true,
		args: [ 6, 1, 5 ],
		expected: 5
	} );
	tm.addCondition( {
		name: 'under',
		success: true,
		args: [ -1, 1, 5 ],
		expected: 1
	} );
	await tm.run();
} );
TestNS.test( 'overflow', async function( t ){
	//console.error( inspThis.call( defaultExport ) );
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.overflow } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.overflow } );
	tm.addCondition( {
		name: 'safe',
		success: true,
		args: [ 5, 1, 5 ],
		expected: 5
	} );
	tm.addCondition( {
		name: 'over',
		success: true,
		args: [ 5.25, 1, 5 ],
		expected: 1.25
	} );
	tm.addCondition( {
		name: 'under',
		success: true,
		args: [ -1.5, 1, 5 ],
		expected: 2.5
	} );
	await tm.run();
} );
TestNS.test( 'inRange', async function( t ){
	//console.error( inspThis.call( defaultExport ) );
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.inRange } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.inRange } );
	tm.addCondition( {
		name: 'safe',
		success: true,
		args: [ 3, 1, 5 ],
		expected: true
	} );
	tm.addCondition( {
		name: 'over',
		success: true,
		args: [ 5, 1, 5 ],
		expected: false
	} );
	tm.addCondition( {
		name: 'under',
		success: true,
		args: [ -1, 1, 5 ],
		expected: false
	} );
	await tm.run();
} );
TestNS.test( 'normalisePolarAngle', async function( t ){
	//console.error( inspThis.call( defaultExport ) );
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: defaultExport.normalisePolarAngle } );
	tm.addFunction( { name: 'namespaceExport', func: namespaceExport.normalisePolarAngle } );
	tm.addCondition( {
		name: 'safe',
		success: true,
		args: [ 240 ],
		expected: 240
	} );
	tm.addCondition( {
		name: 'over',
		success: true,
		args: [ 721 ],
		expected: 1
	} );
	tm.addCondition( {
		name: 'under',
		success: true,
		args: [ -45 ],
		expected: 315
	} );
	await tm.run();
} );
TestNS.test( 'Bound', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	var bound = defaultExport.Bound( 1, 5 );
	AssertNS.deepStrictEqual( namespaceExport.Bound.isBound( bound ), true );
	AssertNS.deepStrictEqual( defaultExport.Bound.isBound( { lower: 1, upper: 1 } ), false );
	AssertNS.deepStrictEqual( bound.lower, 1 );
	AssertNS.deepStrictEqual( bound.upper, 5 );
	AssertNS.deepStrictEqual( bound.higher, 5 );
	AssertNS.deepStrictEqual( bound.mode, namespaceExport.Bound.MODES.NORMAL );
	AssertNS.deepStrictEqual( bound.size, 4 );
	AssertNS.deepStrictEqual( bound.inNormal( 4 ), true );
	AssertNS.deepStrictEqual( bound.inNormal( 5 ), false );
	AssertNS.deepStrictEqual( bound.inInclusive( 5 ), true );
	AssertNS.deepStrictEqual( bound.inInclusive( 0 ), false );
	AssertNS.deepStrictEqual( bound.inExclusive( 2 ), true );
	AssertNS.deepStrictEqual( bound.inExclusive( 1 ), false );
	AssertNS.deepStrictEqual( bound.isIn( 1 ), true );
	AssertNS.deepStrictEqual( bound.isIn( 5 ), false );
	AssertNS.deepStrictEqual( bound.min( 0 ), 0 );
	AssertNS.deepStrictEqual( bound.min( 6 ), 5 );
	AssertNS.deepStrictEqual( bound.max( 0 ), 1 );
	AssertNS.deepStrictEqual( bound.max( 6 ), 6 );
	AssertNS.deepStrictEqual( bound.clamp( 0 ), 1 );
	AssertNS.deepStrictEqual( bound.clamp( 6 ), 5 );
	AssertNS.deepStrictEqual( bound.clamp( 3 ), 3 );
	AssertNS.deepStrictEqual( bound.toString(), '[1,5)' );
	var bound2 = new namespaceExport.Bound( -1, 1, defaultExport.Bound.MODES.INCLUSIVE );
	AssertNS.deepStrictEqual( bound2.mode, defaultExport.Bound.MODES.INCLUSIVE );
	AssertNS.deepStrictEqual( bound2.size, 2 );
	AssertNS.deepStrictEqual( bound2.isIn( -1 ), true );
	AssertNS.deepStrictEqual( bound2.isIn( 5 ), false );
	AssertNS.deepStrictEqual( bound2.toString(), '[-1,1]' );
	var bound3 = new defaultExport.Bound( 3, 20, namespaceExport.Bound.MODES.EXCLUSIVE );
	AssertNS.deepStrictEqual( bound3.mode, namespaceExport.Bound.MODES.EXCLUSIVE );
	AssertNS.deepStrictEqual( bound3.size, 17 );
	AssertNS.deepStrictEqual( bound3.isIn( 19 ), true );
	AssertNS.deepStrictEqual( bound3.isIn( 20 ), false );
	AssertNS.deepStrictEqual( bound3.toString(), '(3,20)' );
	AssertNS.deepStrictEqual( bound.overlap( bound2 ), 0b0110 );
	AssertNS.deepStrictEqual( bound.overlap( bound3 ), 0b1001 );
	AssertNS.deepStrictEqual( bound2.overlap( bound3 ), 0 );
	AssertNS.deepStrictEqual( defaultExport.Bound.sortLowestFirst( bound, bound2 ) > 0, true );
	AssertNS.deepStrictEqual( defaultExport.Bound.sortLowestFirst( bound, bound3 ) < 0, true );
	AssertNS.deepStrictEqual( defaultExport.Bound.sortLowestFirst( bound, bound ) == 0, true );
	var bound_list = defaultExport.BoundList();
	AssertNS.deepStrictEqual( bound_list.bounds, 0 );
	bound_list.mergeAdd( bound );
	bound_list.mergeAdd( bound2 );
	bound_list.mergeAdd( bound3 );
	//console.error( '%o', bound_list );
	AssertNS.deepStrictEqual( bound_list.bounds, 1 );
	AssertNS.deepStrictEqual( bound_list.isIn( -1 ), true );
	AssertNS.deepStrictEqual( bound_list.isIn( 21 ), false );
	AssertNS.deepStrictEqual( bound_list.lowest, -1 );
	AssertNS.deepStrictEqual( bound_list.highest, 20 );
	var bound_list2 = new namespaceExport.BoundList();
	bound_list2.mergeAdd( bound2 );
	bound_list2.mergeAdd( bound3 );
	AssertNS.deepStrictEqual( bound_list2.bounds, 2 );
	AssertNS.deepStrictEqual( bound_list2.isIn( -1 ), true );
	AssertNS.deepStrictEqual( bound_list2.isIn( 20 ), false );
	AssertNS.deepStrictEqual( bound_list2.isIn( 2 ), false );
	AssertNS.deepStrictEqual( bound_list2.lowest, -1 );
	AssertNS.deepStrictEqual( bound_list2.highest, 20 );
	var bound_list3 = namespaceExport.BoundList();
	bound_list3.boundsArray.push( bound, bound2, bound3 );
	bound_list3.reduce();
	AssertNS.deepStrictEqual( bound_list3.bounds, 1 );
	AssertNS.deepStrictEqual( bound_list3.isIn( -1 ), true );
	AssertNS.deepStrictEqual( bound_list3.isIn( 21 ), false );
	AssertNS.deepStrictEqual( bound_list3.lowest, -1 );
	AssertNS.deepStrictEqual( bound_list3.highest, 20 );
} );

// cno-math.test.js EOF

