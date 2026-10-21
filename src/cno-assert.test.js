#!/usr/bin/env node
/**
# [cno-assert.test.js](src/cno-assert.test.js)
> Tests for [`cno-assert`](./cno-assert.js).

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
	import AssertNS, {
		assertTruthy,
		assertNumber,
		assertLessThan,
		assertGreaterThan,
		assertSameType,
		assertNonstrictNotEqual,
		assertIsEmpty,
		assertIsNullOrUndefined,
		assertIsNullOrEmpty,
		assertStrictlyNotEqual,
		assertInstanceof,
		assertExpectedError,
		assertObjectsQuantitativelyEqual,
		assertNullOrFunction,
		assertIsMap,
		deepStrictEqual
	} from './cno-assert.js';
	import TestNS from './cno-test-matrix.js';
	//## Standard
	//## External
//# Constants
const FILENAME = 'cno-assert.test.js';
//## Errors

//# Global Variables
/**## Functions*/
TestNS.test( 'module-shape', async function( t ){
	t.diagnostic( t.name );
	// The default export is a namespace object that also spreads node's strict assert.
	deepStrictEqual( typeof(AssertNS), 'object' );
	deepStrictEqual( AssertNS.assertTruthy, assertTruthy );
	deepStrictEqual( AssertNS.assertIsMap, assertIsMap );
	// The repo-specific asserts plus the re-exported node asserts are all present.
	for( const name of [ 'assertTruthy', 'assertNumber', 'assertLessThan', 'assertGreaterThan', 'assertSameType', 'assertNonstrictNotEqual', 'assertIsEmpty', 'assertIsNullOrUndefined', 'assertIsNullOrEmpty', 'assertStrictlyNotEqual', 'assertInstanceof', 'assertExpectedError', 'assertObjectsQuantitativelyEqual', 'assertNullOrFunction', 'assertIsMap' ] ){
		t.diagnostic( `${t.name}:${name}` );
		deepStrictEqual( typeof(AssertNS[name]), 'function' );
	}
	deepStrictEqual( typeof(AssertNS.deepStrictEqual), 'function' );
	deepStrictEqual( typeof(AssertNS.ok), 'function' );
} );
TestNS.test( 'assertTruthy', async function( t ){
	t.diagnostic( t.name );
	AssertNS.assertIsNullOrUndefined( assertTruthy( true ) );
	AssertNS.assertIsNullOrUndefined( assertTruthy( 1 ) );
	AssertNS.assertIsNullOrUndefined( assertTruthy( 'non-empty' ) );
	AssertNS.throws(
		() => assertTruthy( false ),
		( error ) => {
			AssertNS.assertInstanceof( error, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( error.code, 'ERR_ASSERTION_TRUTHY' );
			return true;
		}
	);
	AssertNS.throws( () => assertTruthy( 0 ), { code: 'ERR_ASSERTION_TRUTHY' } );
	AssertNS.throws( () => assertTruthy( null ), { code: 'ERR_ASSERTION_TRUTHY' } );
	AssertNS.throws( () => assertTruthy( undefined ), { code: 'ERR_ASSERTION_TRUTHY' } );
} );
TestNS.test( 'assertNumber', async function( t ){
	t.diagnostic( t.name );
	AssertNS.assertIsNullOrUndefined( assertNumber( 0 ) );
	AssertNS.assertIsNullOrUndefined( assertNumber( -1.5 ) );
	AssertNS.assertIsNullOrUndefined( assertNumber( Number.NaN ) );
	AssertNS.throws(
		() => assertNumber( '0' ),
		( error ) => {
			AssertNS.assertInstanceof( error, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( error.code, 'ERR_ASSERTION_NUMBER' );
			return true;
		}
	);
	AssertNS.throws( () => assertNumber( null ), { code: 'ERR_ASSERTION_NUMBER' } );
	AssertNS.throws( () => assertNumber( true ), { code: 'ERR_ASSERTION_NUMBER' } );
} );
TestNS.test( 'assertLessThan', async function( t ){
	t.diagnostic( t.name );
	AssertNS.assertIsNullOrUndefined( assertLessThan( 1, 2 ) );
	AssertNS.assertIsNullOrUndefined( assertLessThan( -1, 0 ) );
	// Non-number actual propagates assertNumber's error.
	AssertNS.throws( () => assertLessThan( '1', 2 ), { code: 'ERR_ASSERTION_NUMBER' } );
	// Non-number expected propagates assertNumber's error.
	AssertNS.throws( () => assertLessThan( 1, '2' ), { code: 'ERR_ASSERTION_NUMBER' } );
	AssertNS.throws(
		() => assertLessThan( 2, 1 ),
		( error ) => {
			AssertNS.assertInstanceof( error, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( error.code, 'ERR_ASSERTION_LESSTHAN' );
			return true;
		}
	);
	AssertNS.throws( () => assertLessThan( 1, 1 ), { code: 'ERR_ASSERTION_LESSTHAN' } );
} );
TestNS.test( 'assertGreaterThan', async function( t ){
	t.diagnostic( t.name );
	AssertNS.assertIsNullOrUndefined( assertGreaterThan( 2, 1 ) );
	AssertNS.assertIsNullOrUndefined( assertGreaterThan( 0, -1 ) );
	AssertNS.throws( () => assertGreaterThan( '2', 1 ), { code: 'ERR_ASSERTION_NUMBER' } );
	AssertNS.throws( () => assertGreaterThan( 2, '1' ), { code: 'ERR_ASSERTION_NUMBER' } );
	AssertNS.throws(
		() => assertGreaterThan( 1, 2 ),
		( error ) => {
			AssertNS.assertInstanceof( error, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( error.code, 'ERR_ASSERTION_GREATERTHAN' );
			return true;
		}
	);
	AssertNS.throws( () => assertGreaterThan( 1, 1 ), { code: 'ERR_ASSERTION_GREATERTHAN' } );
} );
TestNS.test( 'assertSameType', async function( t ){
	t.diagnostic( t.name );
	AssertNS.assertIsNullOrUndefined( assertSameType( 1, 2 ) );
	AssertNS.assertIsNullOrUndefined( assertSameType( 'a', 'b' ) );
	AssertNS.assertIsNullOrUndefined( assertSameType( null, null ) );
	AssertNS.throws(
		() => assertSameType( 1, '1' ),
		( error ) => {
			AssertNS.assertInstanceof( error, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( error.code, 'ERR_ASSERTION_SAMETYPE' );
			return true;
		}
	);
	AssertNS.throws( () => assertSameType( null, undefined ), { code: 'ERR_ASSERTION_SAMETYPE' } );
} );
TestNS.test( 'assertNonstrictNotEqual', async function( t ){
	t.diagnostic( t.name );
	AssertNS.assertIsNullOrUndefined( assertNonstrictNotEqual( 1, 2 ) );
	AssertNS.assertIsNullOrUndefined( assertNonstrictNotEqual( 'a', 'b' ) );
	AssertNS.throws(
		() => assertNonstrictNotEqual( 1, '1' ),
		( error ) => {
			AssertNS.assertInstanceof( error, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( error.code, 'ERR_ASSERTION_NONSTRICTNOTEQUAL' );
			return true;
		}
	);
	AssertNS.throws( () => assertNonstrictNotEqual( 0, false ), { code: 'ERR_ASSERTION_NONSTRICTNOTEQUAL' } );
} );
TestNS.test( 'assertIsEmpty', async function( t ){
	t.diagnostic( t.name );
	AssertNS.assertIsNullOrUndefined( assertIsEmpty( '' ) );
	AssertNS.assertIsNullOrUndefined( assertIsEmpty( [] ) );
	AssertNS.assertIsNullOrUndefined( assertIsEmpty( {} ) );
	AssertNS.assertIsNullOrUndefined( assertIsEmpty( null ) );
	AssertNS.throws(
		() => assertIsEmpty( 'non-empty' ),
		( error ) => {
			AssertNS.assertInstanceof( error, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( error.code, 'ERR_ASSERTION_ISEMPTY' );
			return true;
		}
	);
	AssertNS.throws( () => assertIsEmpty( [ 1 ] ), { code: 'ERR_ASSERTION_ISEMPTY' } );
} );
TestNS.test( 'assertIsNullOrUndefined', async function( t ){
	t.diagnostic( t.name );
	AssertNS.assertIsNullOrUndefined( assertIsNullOrUndefined( null ) );
	AssertNS.assertIsNullOrUndefined( assertIsNullOrUndefined( undefined ) );
	AssertNS.throws(
		() => assertIsNullOrUndefined( 0 ),
		( error ) => {
			AssertNS.assertInstanceof( error, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( error.code, 'ERR_ASSERTION_ISNULLORUNDEFINED' );
			return true;
		}
	);
	AssertNS.throws( () => assertIsNullOrUndefined( '' ), { code: 'ERR_ASSERTION_ISNULLORUNDEFINED' } );
	AssertNS.throws( () => assertIsNullOrUndefined( false ), { code: 'ERR_ASSERTION_ISNULLORUNDEFINED' } );
} );
TestNS.test( 'assertIsNullOrEmpty', async function( t ){
	t.diagnostic( t.name );
	// Empty strings, null, and undefined all pass.
	AssertNS.assertIsNullOrUndefined( assertIsNullOrEmpty( '' ) );
	AssertNS.assertIsNullOrUndefined( assertIsNullOrEmpty( null ) );
	AssertNS.assertIsNullOrUndefined( assertIsNullOrEmpty( undefined ) );
	// A non-empty string fails via assertIsEmpty; its message is the string-specific one.
	AssertNS.throws(
		() => assertIsNullOrEmpty( 'non-empty' ),
		( error ) => {
			AssertNS.assertInstanceof( error, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( error.code, 'ERR_ASSERTION_ISNULLOREMPTY' );
			AssertNS.assertInstanceof( error.cause, AssertNS.AssertionError );
			return true;
		}
	);
	// A non-string, non-null value fails via assertIsNullOrUndefined.
	AssertNS.throws( () => assertIsNullOrEmpty( 0 ), { code: 'ERR_ASSERTION_ISNULLOREMPTY' } );
	AssertNS.throws( () => assertIsNullOrEmpty( false ), { code: 'ERR_ASSERTION_ISNULLOREMPTY' } );
} );
TestNS.test( 'assertStrictlyNotEqual', async function( t ){
	t.diagnostic( t.name );
	// Different types and different values pass.
	AssertNS.assertIsNullOrUndefined( assertStrictlyNotEqual( 1, 2 ) );
	AssertNS.assertIsNullOrUndefined( assertStrictlyNotEqual( 'a', 'b' ) );
	// Same type but equal value -> error path (message name/value overriding).
	AssertNS.throws(
		() => assertStrictlyNotEqual( 1, 1, 'myName', 'myValue', 'number' ),
		( error ) => {
			AssertNS.assertInstanceof( error, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( error.code, 'ERR_ASSERTION_STRICTLYNOTEQUAL' );
			return true;
		}
	);
	// Default name/value/expectedType fallbacks.
	AssertNS.throws( () => assertStrictlyNotEqual( 1, 1 ), { code: 'ERR_ASSERTION_STRICTLYNOTEQUAL' } );
	// Different types -> type-mismatch error path (uses name/value/expectedType overrides).
	AssertNS.throws(
		() => assertStrictlyNotEqual( 1, '1', 'myName', 'myValue', 'string' ),
		( error ) => {
			AssertNS.assertInstanceof( error, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( error.code, 'ERR_ASSERTION_STRICTLYNOTEQUAL' );
			return true;
		}
	);
	// Different types with default fallbacks.
	AssertNS.throws( () => assertStrictlyNotEqual( 1, '1' ), { code: 'ERR_ASSERTION_STRICTLYNOTEQUAL' } );
} );
TestNS.test( 'assertInstanceof', async function( t ){
	t.diagnostic( t.name );
	AssertNS.assertIsNullOrUndefined( assertInstanceof( new TypeError('x'), TypeError ) );
	AssertNS.assertIsNullOrUndefined( assertInstanceof( [], Array ) );
	AssertNS.throws(
		() => assertInstanceof( {}, Array ),
		( error ) => {
			AssertNS.assertInstanceof( error, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( error.code, 'ERR_ASSERTION_INSTANCEOF' );
			return true;
		}
	);
	AssertNS.throws( () => assertInstanceof( 'x', TypeError ), { code: 'ERR_ASSERTION_INSTANCEOF' } );
} );
TestNS.test( 'assertExpectedError', async function( t ){
	t.diagnostic( t.name );
	var error = new TypeError('bad');
	error.code = 'ERR_INVALID_ARG_TYPE';
	// Matches: type and code both match.
	AssertNS.assertIsNullOrUndefined( assertExpectedError( error, { constructor: TypeError, code: 'ERR_INVALID_ARG_TYPE' } ) );
	// Code mismatch.
	AssertNS.throws(
		() => assertExpectedError( error, { constructor: TypeError, code: 'ERR_INVALID_ARG_VALUE' } ),
		( e ) => {
			AssertNS.assertInstanceof( e, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( e.code, 'ERR_ASSERTION_EXPECTEDERROR' );
			return true;
		}
	);
	// Type mismatch (constructor path with constructor_string override).
	AssertNS.throws(
		() => assertExpectedError( error, { constructor: RangeError, code: 'ERR_INVALID_ARG_TYPE', constructor_string: 'RangeError' } ),
		{ code: 'ERR_ASSERTION_EXPECTEDERROR' }
	);
	// Type mismatch uses default constructor_string fallback.
	AssertNS.throws(
		() => assertExpectedError( error, { constructor: RangeError, code: 'ERR_INVALID_ARG_TYPE' } ),
		{ code: 'ERR_ASSERTION_EXPECTEDERROR' }
	);
} );
TestNS.test( 'assertObjectsQuantitativelyEqual', async function( t ){
	t.diagnostic( t.name );
	AssertNS.assertIsNullOrUndefined( assertObjectsQuantitativelyEqual( { a: 1, b: [ 2, 3 ] }, { a: 1, b: [ 2, 3 ] } ) );
	AssertNS.throws(
		() => assertObjectsQuantitativelyEqual( { a: 1 }, { a: 2 } ),
		( error ) => {
			AssertNS.assertInstanceof( error, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( error.code, 'ERR_ASSERTION_OBJECTSQUANTITAIVELYEQUAL' );
			return true;
		}
	);
	AssertNS.throws( () => assertObjectsQuantitativelyEqual( { a: 1 }, { b: 1 } ), { code: 'ERR_ASSERTION_OBJECTSQUANTITAIVELYEQUAL' } );
} );
TestNS.test( 'assertNullOrFunction', async function( t ){
	t.diagnostic( t.name );
	AssertNS.assertIsNullOrUndefined( assertNullOrFunction( null ) );
	AssertNS.assertIsNullOrUndefined( assertNullOrFunction( undefined ) );
	AssertNS.assertIsNullOrUndefined( assertNullOrFunction( () => {} ) );
	AssertNS.throws(
		() => assertNullOrFunction( {} ),
		( error ) => {
			AssertNS.assertInstanceof( error, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( error.code, 'ERR_ASSERTION_NULLORFUNCTION' );
			return true;
		}
	);
	AssertNS.throws( () => assertNullOrFunction( 0 ), { code: 'ERR_ASSERTION_NULLORFUNCTION' } );
} );
TestNS.test( 'assertIsMap', async function( t ){
	t.diagnostic( t.name );
	AssertNS.assertIsNullOrUndefined( assertIsMap( new Map() ) );
	AssertNS.throws(
		() => assertIsMap( {} ),
		( error ) => {
			AssertNS.assertInstanceof( error, AssertNS.AssertionError );
			AssertNS.deepStrictEqual( error.code, 'ERR_ASSERTION_ISMAP' );
			return true;
		}
	);
	AssertNS.throws( () => assertIsMap( null ), { code: 'ERR_ASSERTION_ISMAP' } );
} );

// cno-assert.test.js EOF
