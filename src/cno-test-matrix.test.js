#!/usr/bin/env node
/**
# [cno-test-matrix.test.js](src/cno-test-matrix.test.js)
> Testing the TestMatrix. This is going to get confusing.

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
	import TestNS from './cno-test-matrix.js';
	import Noop from './cno-noop.js';
	import { TestMatrix, Condition } from './cno-test-matrix.js';
	import { AssertionError } from './cno-assert.js';
	//## Standard
	//## External

//# Constants
const FILENAME = 'cno-test-matrix.test.js';
//## Errors

//# Global Variables
/**## Functions*/
TestNS.test( 'TestMatrix:constructor:returns', async function( t ){
	t.diagnostic( t.name );
	var test_matrix;
	var return_error = null;
	try{
		test_matrix = TestMatrix( { testContext: t } );
	} catch( error ){
		console.error( `TestMatrix#constructor threw an error: ${error}` );
	}
	try{
		test_matrix.addFunction( { name: 'constructor', func: TestMatrix } );
	} catch(error){
		return_error = new Error(`test_matrix.addFunction threw an error: ${error}`);
		console.error( return_error );
	}
	try{
		test_matrix.addCondition( { name: 'essential', success: true, args: [ { testContext: t } ], expected: ( value ) => {
			//console.log( `'expected' received: ${value}:${typeof(value)}` );
			var _return = TestMatrix.isTestMatrix( value );
			//console.log( `For value=${value} _return=${_return}` );
			return _return;
		} } );
	} catch( error ){
		console.error( `test_matrix.addCondition threw an error: ${error}` );
	}
	await test_matrix.run( { t: t } );
	var tm2 = new TestMatrix( { testContext: t } );
	tm2.addFunction( { name: 'tm1.addFunction', func: test_matrix.addFunction } );
	tm2.addCondition( { name: 'invalid:input_options',  args: [ false ], expected: { instanceOf: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm2.addCondition( { name: 'invalid:input_options.name',  args: [ { name: false, func: Noop.returnNull } ], expected: { instanceOf: Error, code: 'ERR_INVALID_ARG_VALUE' } } );
	tm2.addCondition( { name: 'invalid:input_options.func',  args: [ { name: 'yo', func: false } ], expected: { instanceOf: Error, code: 'ERR_INVALID_ARG_VALUE' } } );
	await tm2.run( { t: t, logFunction: console.log } );
	var tm3 = new TestMatrix( { testContext: t } );
	tm3.addFunction( { name: 'tm2.addCondition', func: tm2.addCondition } );
	tm3.addCondition( { name: 'invalid:input_options', args: [ false ], expected: { instanceOf: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm3.addCondition( { name: 'invalid:input_options.name', args: [ { name: false, condition: new Condition() } ], expected: { instanceOf: Error, code: 'ERR_INVALID_ARG_VALUE' } } );
	tm3.addCondition( { name: 'invalid:input_options.condition', args: [ { name: 'yo', condition: false } ], expected: { instanceOf: Error, code: 'ERR_INVALID_ARG_VALUE' } } );
	tm3.run( { t: t, logFunction: console.log } );
	var tm4 = new TestMatrix( { testContext: t } );
	var fail_function = () => {
		throw new Error( 'Generic failure.' );
	};
	var skip_condition = Condition( {
		skip: true,
		debug: false,
		success: false,
		promise: false,
		args: [],
		expected: Noop.returnTrue
	} );
	var fail_condition = new Condition( {
		debug: true,
		success: false,
		args: [],
		expected: Noop.returnTrue
	} );
	tm4.addFunction( { name: 'FailFunc', func: fail_function } );
	tm4.addCondition( { name: 'skip_condition', condition: skip_condition } );
	tm4.addCondition( { name: 'fail_condition', condition: fail_condition } );
	await tm4.run( { t: t } );
	var tm5 = new TestMatrix( { testContext: t } );
	var promise_function = ( x ) => {
		if( x === true ){
			return Promise.resolve( true );
		} else{
			return Promise.reject( new Error() );
		}
	}
	tm5.addFunction( { name: 'PromiseFunction', func: promise_function } );
	tm5.addCondition( {
		name: 'promise_success', 
		success: true,
		promise: true,
		args: [ true ],
		expected: true
	} );
	tm5.addCondition( {
		name: 'promise_reject', 
		success: false,
		promise: true,
		args: [ false ],
		expected: { instanceOf: Error }
	} );
	await tm5.run( { t: t } );
	try{
		TestMatrix.isTestMatrix( false );
	} catch( error ){
		console.log( error );
	}
	try{
		await tm5.run( false );
	} catch( error ){
		console.log( error );
	}
} );
TestNS.test( 'TestMatrix.prototype.addFunction', async function( t ){
	t.diagnostic( t.name );
	var return_error = null;
	var tm = new TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'addFunction', func: tm.addFunction } );
	tm.addCondition( {
		name: 'too-many-args',
		success: false,
		args: [ 0, 1, 2 ],
		expected: { constructor: Error }
	} );
	tm.addCondition( {
		name: 'too-few-args',
		success: false,
		args: [],
		expected: { constructor: Error }
	} );
	tm.addCondition( {
		name: 'invalid-name',
		success: false,
		args: [ false, Noop.returnTrue ],
		expected: {
			constructor: AssertionError,
			code: 'ERR_ASSERTION_STRICTLYNOTEQUAL'
		}
	} );
	tm.addCondition( {
		name: 'invalid-func',
		success: false,
		args: [ 'invalid-func', false ],
		expected: {
			constructor: TypeError,
			code: 'ERR_INVALID_ARG_TYPE'
		}
	} );
	tm.addCondition( {
		name: 'input-options-non-object',
		success: false,
		args: [ false ],
		expected: {
			constructor: TypeError,
			code: 'ERR_INVALID_ARG_TYPE'
		}
	} );
	await tm.run();
	tm.functionsMap.clear();
	tm.addFunction( 'multi-arg-success', Noop.returnTrue );
	tm.conditionsMap.clear();
	tm.addCondition( {
		name: 'multi-arg-success',
		success: true,
		args: [],
		expected: true
	} );
	await tm.run();
} );

// cno-test-matrix.test.js EOF

