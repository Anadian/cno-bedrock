#!/usr/bin/env node
/**
# [cno-bytes.test.js](src/cno-bytes.test.js)
> Tests for [cno-bytes](src/cno-bytes.js).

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
	import DefaultExport from './cno-bytes.js';
	import * as NamespaceExport from './cno-bytes.js';
	import { getBase16FromBuffer, getBufferFromBase16, deriveAOBStringFromSamplesArray, AOB } from './cno-bytes.js';
	//## Standard
	//## External

//# Constants
const FILENAME = 'cno-bytes.test.js';
//## Errors

//# Global Variables
/**## Functions*/
TestNS.test( 'getBase16FromBuffer', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: DefaultExport.getBase16FromBuffer } );
	tm.addFunction( { name: 'namespaceExport', func: NamespaceExport.getBase16FromBuffer } );
	tm.addFunction( { name: 'namedExport', func: getBase16FromBuffer } );
	tm.addCondition( {
		name: 'input_buffer_type',
		success: false,
		promise: false,
		args: [ null ],
		expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' }
	} );
	tm.addCondition( {
		name: 'input_options_type',
		success: false,
		promise: false,
		args: [ Buffer.from( 'text', 'utf8' ), false ],
		expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' }
	} );
	tm.addCondition( {
		name: 'noop',
		success: true,
		debug: true,
		promise: false,
		args: [ Buffer.from( 'text', 'utf8' ), { noop: true } ],
		expected: ''
	} );
	tm.addCondition( {
		name: 'defaults',
		success: true,
		promise: false,
		args: [ Buffer.from( 'text\n\0\t ~', 'utf8' ) ],
		expected: '746578740A0009207E'
	} );
	tm.addCondition( {
		name: 'lowercase',
		success: true,
		promise: false,
		args: [ Buffer.from( 'text\n\0\t ~', 'utf8' ), { uppercase: false } ],
		expected: '746578740a0009207e'
	} );
	tm.addCondition( {
		name: 'space',
		success: true,
		promise: false,
		args: [ Buffer.from( 'text\n\0\t ~', 'utf8' ), { space: true } ],
		expected: '74 65 78 74 0A 00 09 20 7E'
	} );
	tm.addCondition( {
		name: 'prefix',
		success: true,
		promise: false,
		args: [ Buffer.from( 'text\n\0\t ~', 'utf8' ), { prefix: true } ],
		expected: 'F746578740A0009207E'
	} );
	tm.addCondition( {
		name: 'lower-prefix',
		success: true,
		promise: false,
		args: [ Buffer.from( 'text\n\0\t ~', 'utf8' ), { uppercase: false, prefix: true } ],
		expected: 'f746578740a0009207e'
	} );
	tm.addCondition( {
		name: 'all-toggled',
		success: true,
		promise: false,
		args: [ Buffer.from( 'text\n\0\t ~', 'utf8' ), { uppercase: false, space: true, prefix: true } ],
		expected: 'f74 65 78 74 0a 00 09 20 7e'
	} );
	await tm.run( { logFunction: console.log } );
} );
TestNS.test( 'getBufferFromBase16', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: DefaultExport.getBufferFromBase16 } );
	tm.addFunction( { name: 'namespaceExport', func: NamespaceExport.getBufferFromBase16 } );
	tm.addFunction( { name: 'namedExport', func: getBufferFromBase16 } );
	tm.addCondition( {
		name: 'input_string_type',
		success: false,
		promise: false,
		args: [ false ],
		expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' }
	} );
	tm.addCondition( {
		name: 'input_string_value',
		success: false,
		promise: false,
		args: [ '' ],
		expected: { constructor: Error, code: 'ERR_INVALID_ARG_VALUE' }
	} );
	tm.addCondition( {
		name: 'input_options_type',
		success: false,
		promise: false,
		args: [ '746578740A0009207E', false ],
		expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' }
	} );
	tm.addCondition( {
		name: 'noop',
		success: true,
		promise: false,
		args: [ '746578740A0009207E', { noop: true } ],
		expected: null
	} );
	tm.addCondition( {
		name: 'defaults',
		success: true,
		promise: false,
		args: [ '746578740A0009207E' ],
		expected: Buffer.from( 'text\n\0\t ~', 'utf8' )
	} );
	tm.addCondition( {
		name: 'lowercase',
		success: true,
		promise: false,
		args: [ '746578740a0009207e' ],
		expected: Buffer.from( 'text\n\0\t ~', 'utf8' )
	} );
	tm.addCondition( {
		name: 'space',
		success: true,
		promise: false,
		args: [ '74 65 78 74 0A 00 09 20 7E', { space: true } ],
		expected: Buffer.from( 'text\n\0\t ~', 'utf8' )
	} );
	tm.addCondition( {
		name: 'prefix',
		success: true,
		promise: false,
		args: [ 'F746578740A0009207E', { prefix: true } ],
		expected: Buffer.from( 'text\n\0\t ~', 'utf8' )
	} );
	tm.addCondition( {
		name: 'lower-prefix',
		success: true,
		promise: false,
		args: [ 'f746578740a0009207e', { prefix: true } ],
		expected: Buffer.from( 'text\n\0\t ~', 'utf8' )
	} );
	tm.addCondition( {
		name: 'all-toggled',
		success: true,
		promise: false,
		args: [ 'f74 65 78 74 0a 00 09 20 7e', { space: true, prefix: true } ],
		expected: Buffer.from( 'text\n\0\t ~', 'utf8' )
	} );
	await tm.run();
} );
TestNS.test( 'deriveAOBStringFromSamplesArray', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: DefaultExport.deriveAOBStringFromSamplesArray } );
	tm.addFunction( { name: 'namespaceExport', func: NamespaceExport.deriveAOBStringFromSamplesArray } );
	tm.addFunction( { name: 'namedExport', func: deriveAOBStringFromSamplesArray } );
	tm.addCondition( { name: 'invalid-null', success: false, args: [ null ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-nonarray', success: false, args: [ 'AABB' ], expected: { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'single-sample', success: true, args: [ [ 'AABB' ] ], expected: 'AABB' } );
	tm.addCondition( { name: 'identical-samples', success: true, args: [ [ 'ABCD', 'ABCD', 'ABCD' ] ], expected: 'ABCD' } );
	tm.addCondition( { name: 'differing-samples', success: true, args: [ [ 'AABB', 'ABBB' ] ], expected: 'AxBB' } );
	tm.addCondition( { name: 'all-differ', success: true, args: [ [ 'AAAA', 'BBBB' ] ], expected: 'xxxx' } );
	await tm.run();
} );
TestNS.test( 'AOB', async function( t ){
	// Callable with and without `new`.
	var aob = AOB( {} );
	deepStrictEqual( aob instanceof AOB, true );
	deepStrictEqual( new AOB( {} ).name, '' );
	deepStrictEqual( aob.string, '' );
	deepStrictEqual( aob.inputLength, 0 );
	deepStrictEqual( aob.outputLength, 0 );
	deepStrictEqual( aob.samplesArray, [] );
	deepStrictEqual( DefaultExport.AOB( {} ) instanceof AOB, true );
	deepStrictEqual( NamespaceExport.AOB( {} ) instanceof AOB, true );
} );

// cno-bytes.test.js EOF

