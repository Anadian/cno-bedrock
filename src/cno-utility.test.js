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
	import { errorExpected } from './cno-utility.js';
	//## Standard
	//## External
//# Constants
const FILENAME = 'cno-utiliy.test.js';
//## Errors

//# Global Variables
/**## Functions*/
TestNS.test( 'errorExpected:throws', function( t ){
	t.diagnostic( t.name );
	const test_matrix = {
		functions: {
			defaultExport: DefaultExport.errorExpected,
			namespaceExport: NamespaceExport.errorExpected,
			namedExport: errorExpected
		},
		conditions: {
			failure_type: {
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
					instanceOf: AssertNS.AssertionError,
					code: 'ERR_ASSERTION',
					operator: 'fail'
				}
			},
			failure_code: {
				args: [
					{
						instanceOf: Error,
						code: 'ERR_INVALID_ARG_VALUE'
					}
				],
				expected: {
					instanceOf: AssertNS.AssertionError,
					code: 'ERR_ASSERTION',
					operator: 'fail'
				}
			},
			functional: {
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
				expected: {
					instanceOf: AssertNS.AssertionError,
					code: 'ERR_ASSERTION',
					operator: 'fail'
				}
			}
		}
	};
	var new_error = new Error();
	new_error.code = 'ERR_INVALID_ARG_TYPE';
	test_matrix.conditions.failure_code.args.push( new_error );
	for( const function_key of Object.keys( test_matrix.functions ) ){
		var input_function = test_matrix.functions[function_key];
		//console.error( "%s (%s)", function_key, typeof(input_function) );
		for( const condition_key of Object.keys( test_matrix.conditions ) ){
			t.diagnostic( `${t.name}:${function_key}:${condition_key}` );
			var condition = test_matrix.conditions[condition_key];
			var bound_function = input_function.bind( /*{ logger: { log: console.log } }*/null, ...condition.args );
			var validator_function = input_function.bind( /*{ logger: { log: console.log } }*/null, condition.expected ); // Input is also validator
			AssertNS.throws( bound_function, validator_function );
		}
	}
} );
TestNS.test( 'errorExpected:returns', function( t ){
	t.diagnostic( t.name );
	var test_matrix = {
		functions: {
			defaultExport: DefaultExport.errorExpected,
			namespaceExport: NamespaceExport.errorExpected,
			namedExport: errorExpected
		},
		conditions: {
			input_options_default: {
				args: [
					{
						instanceOf: TypeError,
						code: 'ERR_INVALID_ARG_TYPE'
					}
				],
				expected: true
			},
			functional: {
				args: [
					function( input ){
						if( input === 1 ){
							return true;
						} else{
							return false;
						}
					},
					1
				],
				expected: true
			}
		}
	};
	var error = new TypeError();
	error.code = 'ERR_INVALID_ARG_TYPE';
	test_matrix.conditions.input_options_default.args.push( error );
	for( const function_key of Object.keys( test_matrix.functions ) ){
		var input_function = test_matrix.functions[function_key];
		for( const condition_key of Object.keys( test_matrix.conditions ) ){
			t.diagnostic( `${t.name}:${function_key}:${condition_key}` );
			var condition = test_matrix.conditions[condition_key];
			var function_return = input_function.apply( null, condition.args );
			AssertNS.deepStrictEqual( function_return, condition.expected );
		}
	}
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

// cno-utiliy.test.js EOF

