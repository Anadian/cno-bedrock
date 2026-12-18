#!/usr/bin/env node
/**
# [cno-utiliy.test.js](src/cno-utiliy.test.js)
> Test file for `cno-utility.test.js`.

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
	import AssertNS from './cno-assert.js';
	import TestNS from './cno-test-matrix.js';

	import DefaultExport from './cno-utility.js';
	import * as NamespaceExport from './cno-utility.js';
	import { errorExpected, SORT_FUNCTIONS, compactSequenceThis } from './cno-utility.js';
	//## Standard
	//## External
//# Constants
const FILENAME = 'cno-utiliy.test.js';
//## Errors

//# Global Variables
/**## Functions*/
TestNS.test( 'errorExpected:throws', async function( t ){
	t.diagnostic( t.name );
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: DefaultExport.errorExpected } );
	tm.addFunction( { name: 'namespaceExport', func: NamespaceExport.errorExpected } );
	tm.addFunction( { name: 'namedExport', func: errorExpected } );
	tm.addCondition( {
		name: 'failure_type',
		success: false,
		args: [
			{
				instanceOf: TypeError,
				code: 'ERR_INVALID_ARG_TYPE'
			},
			{
				instanceOf: Error,
				code: 'ERR_INVALID_ARG_TYPE'
			}
		],
		expected: {
			instanceOf: Error
		}
	} );
	var temp_error = new Error();
	temp_error.code = 'ERR_INVALID_ARG_TYPE';
	tm.addCondition( {
		name: 'failure_code',
		success: false,
		args: [
			{
				instanceOf: Error,
				code: 'ERR_INVALID_ARG_VALUE'
			},
			temp_error
		],
		expected: {
			instanceOf: Error
		}
	} );
	tm.addCondition( {
		name: 'functional',
		success: true,
		args: [
			function( input ){
				if( input === 1 ){
					return true;
				} else{
					return false;
				}
			},
			0
		],
		expected: false
	} );
	await tm.run();
} );
TestNS.test( 'errorExpected:returns', async function( t ){
	t.diagnostic( t.name );
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( { name: 'defaultExport', func: DefaultExport.errorExpected } );
	tm.addFunction( { name: 'namespaceExport', func: NamespaceExport.errorExpected } );
	tm.addFunction( { name: 'namedExport', func: errorExpected } );
	var temp_error = new TypeError();
	temp_error.code = 'ERR_INVALID_ARG_TYPE';
	tm.addCondition( {
		name: 'input_options_default',
		success: true,
		args: [
			{
				instanceOf: TypeError,
				code: 'ERR_INVALID_ARG_TYPE'
			},
			temp_error
		],
		expected: true
	} );
	await tm.run();
} );
TestNS.test('otherUtilityFunctions', async function( t ){
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.constants = {
		a: {
			same: 1,
			differ: 0,
			deep: {
				same: 2,
				differ: 1
			}
		},
		b: {
			same: 1,
			differ: -1,
			deep: {
				same: 2,
				differ: -2
			}
		}
	};
	tm.addFunction( { name: 'matchByKey_DefaultExport', func: DefaultExport.matchByKey } );
	tm.addFunction( { name: 'matchByKey_NamespaceExport', func: NamespaceExport.matchByKey } );
	tm.addFunction( { name: 'isStrictlyEqualByPropertiesAtPath_DefaultExport', func: DefaultExport.isStrictlyEqualByPropertiesAtPath } );
	tm.addFunction( { name: 'isStrictlyEqualByPropertiesAtPath_NamespaceExport', func: NamespaceExport.isStrictlyEqualByPropertiesAtPath } );
	tm.addCondition( {
		name: 'success',
		success: true,
		args: [ 'same', tm.constants.a, tm.constants.b ],
		expected: true
	} );
	tm.addCondition( {
		name: 'failure',
		success: true,
		args: [ 'differ', tm.constants.a, tm.constants.b ],
		expected: false
	} );
	await tm.run();
	//tm.functionsMap.clear();
	tm.functionsMap.delete( 'matchByKey_DefaultExport' );
	tm.functionsMap.delete( 'matchByKey_NamespaceExport' );
	//tm.conditionsMap.clear();
	tm.addCondition( {
		name: 'success-deep',
		success: true,
		args: [ 'deep.same', tm.constants.a, tm.constants.b ],
		expected: true
	} );
	tm.addCondition( {
		name: 'failure-deep',
		success: true,
		args: [ 'deep.differ', tm.constants.a, tm.constants.b ],
		expected: false
	} );
	await tm.run();
	tm.functionsMap.clear();
	tm.conditionsMap.clear();
	tm.addFunction( { name: 'isStrictlyEqualByPropertiesAtPaths_DefaultExport', func: DefaultExport.isStrictlyEqualByPropertiesAtPaths } );
	tm.addFunction( { name: 'isStrictlyEqualByPropertiesAtPaths_NamespaceExport', func: NamespaceExport.isStrictlyEqualByPropertiesAtPaths } );
	tm.addCondition( {
		name: 'success-deep2',
		success: true,
		args: [ 'deep.differ', 'same', tm.constants.a, tm.constants.b ],
		expected: true
	} );
	tm.addCondition( {
		name: 'failure-deep2',
		success: true,
		args: [ 'deep.differ', 'deep.differ', tm.constants.a, tm.constants.b ],
		expected: false
	} );
	await tm.run();
	tm.functionsMap.clear();
	tm.conditionsMap.clear();
	tm.addFunction( { name: 'copyProperty_DefaultExport', func: DefaultExport.copyProperty } );
	tm.addFunction( { name: 'copyProperty_NamespaceExport', func: NamespaceExport.copyProperty } );
	tm.addCondition( {
		name: 'copyProp',
		success: true,
		args: [ tm.constants.a, 'deep.differ', 'inlined_deep_differ' ],
		expected: {
			same: 1,
			differ: 0,
			deep: {
				same: 2,
				differ: 1
			},
			inlined_deep_differ: 1
		}
	} );
	await tm.run();
	tm.functionsMap.clear();
	tm.conditionsMap.clear();
	tm.addFunction( { name: 'multiMerge_DefaultExport', func: DefaultExport.multiMerge } );
	tm.addFunction( { name: 'multiMerge_NamespaceExport', func: NamespaceExport.multiMerge } );
	tm.addCondition( {
		name: 'multMerg',
		success: true,
		args: [ tm.constants.a, tm.constants.b ],
		expected: {
			same: 1,
			differ: [ 0, -1 ],
			deep: [ {
				same: 2,
				differ: 1
			}, {
				same: 2,
				differ: -2
			} ],
			inlined_deep_differ: 1
		}
	} );
	await tm.run();
	var obj = { a: 0 };
	var a = [ 0, false, '', -1, {}, [], null, undefined, '0', '1', 'true', 'false', obj, obj.a, obj.b, 1 ];
	a.forEach(
		( item, index ) => {
			if( DefaultExport.isDefined(item) ) console.log( "%d is defined", index );
		}
	); 
} );
TestNS.test( 'sort_functions', async function( t ){
	const test_function = function( sort_functions_object ){
		var return_error = null;
		var expected_names = [
			'HIGHEST_FIRST_FUNCTION',
			'LARGEST_FIRST_FUNCTION',
			'LOWEST_FIRST_FUNCTION',
			'SMALLEST_FIRST_FUNCTION'
		];
		AssertNS.deepStrictEqual( Object.keys( sort_functions_object ).sort(), expected_names );
		for( const name of expected_names ){
			AssertNS.deepStrictEqual( Object.getOwnPropertyDescriptor( sort_functions_object, name ).enumerable, true );
		}
		AssertNS.deepStrictEqual( { ...sort_functions_object }.LOWEST_FIRST_FUNCTION, sort_functions_object.LOWEST_FIRST_FUNCTION );
		var unsorted_array = [ 1, -2, 0, 2, -1 ];
		unsorted_array.sort( sort_functions_object.LOWEST_FIRST_FUNCTION );
		AssertNS.assertObjectsQuantitativelyEqual( unsorted_array, [ -2, -1, 0, 1, 2 ] );
		unsorted_array.sort( sort_functions_object.HIGHEST_FIRST_FUNCTION );
		AssertNS.assertObjectsQuantitativelyEqual( unsorted_array, [ 2, 1, 0, -1, -2 ] );
		//console.log( unsorted_array );
		unsorted_array.sort( sort_functions_object.SMALLEST_FIRST_FUNCTION );
		AssertNS.assertObjectsQuantitativelyEqual( unsorted_array, [ 0, 1, -1, 2, -2 ] );
		//console.log( unsorted_array );
		unsorted_array.sort( sort_functions_object.LARGEST_FIRST_FUNCTION );
		AssertNS.assertObjectsQuantitativelyEqual( unsorted_array, [  2, -2, 1, -1, 0 ] );
		//console.log( unsorted_array );
		return true;
	};
	var tm = new TestNS.TestMatrix( { testContext: t } );
	tm.addFunction( 'defaultExport', test_function.bind( null, DefaultExport.SORT_FUNCTIONS ) );
	tm.addFunction( 'namespaceExport', test_function.bind( null, NamespaceExport.SORT_FUNCTIONS ) );
	tm.addFunction( 'namedExport', test_function.bind( null, SORT_FUNCTIONS ) );
	tm.addCondition( { name: 'inlined_test', success: true, debug: true, args: [],
		expected: true /*( received ) => {
			console.log( `'expected' received: ${received} `);
			return true;
		}*/
	} );
	await tm.run();
} );
TestNS.test( 'compactSequenceThis', async function( t ){
	t.diagnostic( t.name );
	var tm = new TestNS.TestMatrix( { testContext: t } );
	var call_default_export = function( receiver, options ){
		return DefaultExport.compactSequenceThis.call( receiver, options );
	};
	var call_namespace_export = function( receiver, options ){
		return NamespaceExport.compactSequenceThis.call( receiver, options );
	};
	var call_named_export = function( receiver, options ){
		return compactSequenceThis.call( receiver, options );
	};
	tm.addFunction( { name: 'defaultExport', func: call_default_export } );
	tm.addFunction( { name: 'namespaceExport', func: call_namespace_export } );
	tm.addFunction( { name: 'namedExport', func: call_named_export } );
	var long_buffer = Buffer.from( Array.from( { length: 20 }, ( value, index ) => index ) );
	// Buffers and compact output.
	tm.addCondition( { name: 'buffer-full', success: true, args: [ Buffer.from( [ 0, 1, 2 ] ) ], expected: 'Buffer#3=[ 0 1 2 ]' } );
	tm.addCondition( { name: 'buffer-compact', success: true, args: [ long_buffer ], expected: 'Buffer#20=[ 0 1 2 3 4 5 6 7 ... 12 13 14 15 16 17 18 19 ]' } );
	tm.addCondition( { name: 'buffer-empty', success: true, args: [ Buffer.alloc( 0 ) ], expected: 'Buffer#0=[]' } );
	// Typed arrays and arrays.
	tm.addCondition( { name: 'typed-uint8', success: true, args: [ new Uint8Array( [ 1, 2, 3 ] ) ], expected: 'Uint8Array#3=[ 1 2 3 ]' } );
	tm.addCondition( { name: 'typed-uint16', success: true, args: [ new Uint16Array( [ 1, 2, 3 ] ) ], expected: 'Uint16Array#3=[ 1 2 3 ]' } );
	tm.addCondition( { name: 'array', success: true, args: [ [ 1, 2, 3, 4 ] ], expected: 'Array#4=[ 1 2 3 4 ]' } );
	// Strings are measured and selected by Unicode code point.
	tm.addCondition( { name: 'string-default', success: true, args: [ 'Hello' ], expected: 'String#5=\'Hello\'' } );
	tm.addCondition( { name: 'string-compact', success: true, args: [ 'Hello, world!', { before: 2, after: 2 } ], expected: 'String#13=\'He...d!\'' } );
	tm.addCondition( { name: 'string-codepoints-decimal', success: true, args: [ 'a' + String.fromCodePoint( 0x1F600 ) + 'b', { elementEncoding: 'decimal', elementSeparator: ' ' } ], expected: 'String#3=\'97 128512 98\'' } );
	// Element encodings.
	tm.addCondition( { name: 'buffer-hexadecimal', success: true, args: [ Buffer.from( [ 0, 15, 16, 255 ] ), { elementEncoding: 'hexadecimal' } ], expected: 'Buffer#4=[ 0x0 0xf 0x10 0xff ]' } );
	tm.addCondition( { name: 'buffer-hex-alias', success: true, args: [ Buffer.from( [ 255 ] ), { elementEncoding: 'hex' } ], expected: 'Buffer#1=[ 0xff ]' } );
	tm.addCondition( { name: 'buffer-utf8', success: true, args: [ Buffer.from( 'Hello' ), { elementEncoding: 'utf8' } ], expected: 'Buffer#5=[ H e l l o ]' } );
	tm.addCondition( { name: 'buffer-utf-8-alias', success: true, args: [ Buffer.from( 'Hello' ), { elementEncoding: 'utf-8' } ], expected: 'Buffer#5=[ H e l l o ]' } );
	tm.addCondition( { name: 'string-decimal', success: true, args: [ 'AB', { elementEncoding: 'decimal' } ], expected: 'String#2=\'65 66\'' } );
	tm.addCondition( { name: 'custom-element-encoder', success: true, args: [ Buffer.from( [ 1, 2 ] ), { elementEncoder: ( value ) => `<${value}>` } ], expected: 'Buffer#2=[ <1> <2> ]' } );
	tm.addCondition( { name: 'bigint64-hexadecimal', success: true, args: [ new BigInt64Array( [ -1n, 10n ] ), { elementEncoding: 'hexadecimal' } ], expected: 'BigInt64Array#2=[ -0x1 0xa ]' } );
	// Pretext options and custom encoders.
	tm.addCondition( { name: 'include-type-false', success: true, args: [ [ 1, 2, 3 ], { includeType: false } ], expected: '3=[ 1 2 3 ]' } );
	tm.addCondition( { name: 'include-length-false', success: true, args: [ [ 1, 2, 3 ], { includeLength: false } ], expected: 'Array=[ 1 2 3 ]' } );
	tm.addCondition( { name: 'no-pretext', success: true, args: [ [ 1, 2, 3 ], { includeType: false, includeLength: false } ], expected: '[ 1 2 3 ]' } );
	tm.addCondition( { name: 'custom-type-length-encoders', success: true, args: [ [ 1, 2, 3 ], { typeEncoder: ( type ) => type.toLowerCase(), lengthEncoder: ( value ) => `n=${value}` } ], expected: 'array#n=3=[ 1 2 3 ]' } );
	tm.addCondition( { name: 'custom-separators', success: true, args: [ [ 1, 2, 3 ], { typeLengthSeparator: ':', pretextContentSeparator: '~', beginContent: '{', endContent: '}', elementSeparator: ',', includeSpace: false } ], expected: 'Array:3~{1,2,3}' } );
	tm.addCondition( { name: 'before-after-zero', success: true, args: [ [ 1, 2, 3 ], { before: 0, after: 0 } ], expected: 'Array#3=[ ... ]' } );
	tm.addCondition( { name: 'noop', success: true, args: [ [ 1, 2, 3 ], { noop: true } ], expected: '' } );
	tm.addCondition( { name: 'validation-function-false', success: true, args: [ [ 1, 2, 3 ], { validationFunction: () => false } ], expected: '' } );
	// Invalid receivers and options throw.
	tm.addCondition( { name: 'invalid-receiver-object', success: false, args: [ {} ], expected: { instanceOf: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-receiver-number', success: false, args: [ 1 ], expected: { instanceOf: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-receiver-dataview', success: false, args: [ new DataView( new ArrayBuffer( 2 ) ) ], expected: { instanceOf: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-options', success: false, args: [ [ 1 ], false ], expected: { instanceOf: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-before', success: false, args: [ [ 1 ], { before: -1 } ], expected: { instanceOf: TypeError, code: 'ERR_INVALID_ARG_VALUE' } } );
	tm.addCondition( { name: 'invalid-after', success: false, args: [ [ 1 ], { after: 1.5 } ], expected: { instanceOf: TypeError, code: 'ERR_INVALID_ARG_VALUE' } } );
	tm.addCondition( { name: 'invalid-include-type', success: false, args: [ [ 1 ], { includeType: 'yes' } ], expected: { instanceOf: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	tm.addCondition( { name: 'invalid-element-encoding', success: false, args: [ [ 1 ], { elementEncoding: 'base64' } ], expected: { instanceOf: TypeError, code: 'ERR_INVALID_ARG_VALUE' } } );
	tm.addCondition( { name: 'invalid-element-encoder', success: false, args: [ [ 1 ], { elementEncoder: 'nope' } ], expected: { instanceOf: TypeError, code: 'ERR_INVALID_ARG_TYPE' } } );
	await tm.run();
} );

// cno-utiliy.test.js EOF

