#!/usr/bin/env node
/**
# [cno-utility.js](src/cno-utility.js)
> Various utilities for debugging and common tasks.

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
	import { getNowISO } from './cno-time.js';
	import { assertExpectedError, assertStrictlyNotEqual, assertIsNullOrEmpty } from './cno-assert.js';
	import { returnNull, returnUndefined } from './cno-noop.js';
	import deriveOptions from './cno-options.js';
	//## Standard
	import { inspect } from 'node:util';
	//## External
	import { nanoid } from 'nanoid';
	import _ from 'lodash';
//# Constants
const FILENAME = 'cno-utility.js';
const SORT_FUNCTIONS = {};
Object.defineProperties( SORT_FUNCTIONS, {
	LOWEST_FIRST_FUNCTION: {
		value: ( a, b ) => {
			return a - b;
		},
		enumerable: true
	},
	HIGHEST_FIRST_FUNCTION: {
		value: ( a, b ) => {
			return b - a;
		},
		enumerable: true
	},
	SMALLEST_FIRST_FUNCTION: {
		value: ( a, b ) => {
			return Math.abs(a) - Math.abs(b);
		},
		enumerable: true
	},
	LARGEST_FIRST_FUNCTION: {
		value: ( a, b ) => {
			return Math.abs(b) - Math.abs(a);
		},
		enumerable: true
	}
} );

//## Errors

//# Global Variables
/**## Functions*/
/**
### annotateThis
> Adds some basic information, UID and creation time, to `this`, useful for debugging.

#### History
| version | change |
| --- | --- |
| 0.0.1 | WIP |
*/
function annotateThis(){
	Object.defineProperties( this, {
		uid: {
			value: nanoid(),
			//configurable: false,
			enumerable: true
			//writable: false
		},
		created: {
			value: getNowISO(),
			enumerable: true
		},
		insp: {
			value: inspThis.bind( this )
		}
	} );
}
/**
### inspThis
> [Inspects](https://nodejs.org/api/util.html#utilinspectobject-options) `this` with some more concise defaults.

#### Parametres
| name | type | description |
| --- | --- | --- |
| options | object | Overwrite options to pass to inspect. \[default: null\] |

#### History
| version | change |
| --- | --- |
| 0.0.1 | WIP |
*/
function inspThis( options = null ){
	options ??= { depth: 1, maxArrayLength: 16, maxStringLength: 64 };
	return inspect( this, options );
}
/**
### getAnnotatedObject
> [`annotateThis`](#annotateThis) but modifies and returns a copy of the given input object.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_object | object | The object to add the properties to. \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| object | The freshly-annotated object. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.0.1 | WIP |
*/
function getAnnotatedObject( input_object = null ){
	// Constants
	const FUNCTION_NAME = 'getAnnotatedObject';
	// Variables
	var _return = null;
	var return_error = null;
	// Parametre checks
	if( typeof(input_object) !== 'object' ){
		return_error = new TypeError('Param "input_object" is not of type object.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	// Function
	_return = Object.assign( {}, input_object );
	annotateThis.call( _return );
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // getAnnotatedObject

/**
### isStrictlyNotEqual
> Returns `true` if the a give property `received` is the same type but not the same value as `invalid`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: {}\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |
| noop | boolean | false | Skip primary functionality. |
| noDefaults | boolean | false | Don't apply static default options. |
| noDynamic | boolean | false | Don't apply dynamic default options. |
| received | object | null | The value to be checked against `invalid`. |
| invalid | object | null | The test condition; same type as that of the expected value in `received` but a different value. |
| code | string | null | The sort of variable/property being checked, used to give more descriptive error messages; should be either 'ARG', 'PROPERTY', or 'RETURN'. |
| name | string | null | The name of the variable/property being checked, used to give more descriptive error messages; dynamically defaults to either 'value' or 'type' depending on which part of operation failed. |
| value | string | null | A string representation of `invalid`, used to give more descriptive error messages; dynamically defaults to `invalid` if not specified. |
| expectedType | string | null | A string representation of the type expected, used to give more descriptive error messages; dynamically defaults to `typeof(invalid)` if not specified. |

#### Returns
| type | description |
| --- | --- |
| boolean | Returns `true` if `received` is the same type but not the same value as `invalid`; throws an descriptive error message otherwise. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_TYPE' | TypeError | Thrown if `received` and `invalid` aren't of the same type and `code` is not provided. |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if `received` and `invalid` aren't of the same type and `code` is given as 'ARG'. |
| 'ERR_INVALID_PROPERTY_TYPE' | TypeError | Thrown if `received` and `invalid` aren't of the same type and `code` is given as 'PROPERTY'. |
| 'ERR_INVALID_RETURN_TYPE' | TypeError | Thrown if `received` and `invalid` aren't of the same type and `code` is given as 'RETURN'. |
| 'ERR_INVALID_VALUE' | Error | Thrown if `received` and `invalid` are an equal value and `code` is not provided. |
| 'ERR_INVALID_ARG_VALUE' | Error | Thrown if `received` and `invalid` are an equal value and `code` is given as 'ARG'. |
| 'ERR_INVALID_PROPERTY_VALUE' | Error | Thrown if `received` and `invalid` are an equal value and `code` is given as 'PROPERTY'. |
| 'ERR_INVALID_RETURN_VALUE' | Error | Thrown if `received` and `invalid` are an equal value and `code` is given as 'RETURN'. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Moved to utility. |
| 0.0.1 | WIP |
*/
function isStrictlyNotEqual( input_options = null, invalid = null ){
	const FUNCTION_NAME = 'isStrictlyNotEqual';
	const DEFAULT_OPTIONS = {
		received: null, // The value to be checked against `invalid`.
		invalid: null, // The test condition; same type as that of the expected value in `received` but a different value.
		name: null, // The name of the variable/property being checked, used to give more descriptive error messages; dynamically defaults to either 'value' or 'type' depending on which part of operation failed.
		value: null, // A string representation of `invalid`, used to give more descriptive error messages; dynamically defaults to `invalid` if not specified.
		expectedType: null, // A string representation of the type expected, used to give more descriptive error messages; dynamically defaults to `typeof(invalid)` if not specified.
		errorCallback: returnUndefined
	};// Variables
	//var arguments_array = Array.from(arguments);
	var _return = false;
	var return_error = null;
	var options = {};
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received.`});
	// Parametre checks
	if( typeof(input_options) !== 'object' && isDefined( invalid ) ){
		options.received = input_options;
		options.invalid = invalid;
	} else{
		options = input_options;
	}

	// Options
	options = deriveOptions.call( this, options, DEFAULT_OPTIONS );
	if( options.noop !== true ){
		// Function
		try{
			assertStrictlyNotEqual( options.received, options.invalid, options.name, options.value, options.expectedType );
			_return = true;
		} catch( error ){
			options.errorCallback( error );
			_return = false;
		}
	} // noop
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // isStrictlyNotEqual

/**
### isNullOrEmpty
> Returns `true` if the a given `input_value` is either an empty string (`''`), `null`, or `undefined`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_value | string|object | The value to check. |

#### Returns
| type | description |
| --- | --- |
| boolean | Returns `true` if `input_value` is an empty string, `null`, or `undefined`; `false` otherwise. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Moved to utility. |
| 0.0.3 | WIP |
*/
function isNullOrEmpty( input_value ){
	const FUNCTION_NAME = 'isNullOrEmpty';
	// Variables
	//var arguments_array = Array.from(arguments);
	var _return = false;
	var return_error = null;
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${input_value}`});
	// Parametre checks
	try{
		this?.logger?.log( 'Begin try' );
		assertIsNullOrEmpty( input_value );
		_return = true;
		this?.logger?.log( 'End try' );
	} catch( error ){
		this?.logger?.log( 'Begin catch: %o', error );
		_return = false;
		this?.logger?.log( 'End catch' );
	}
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // isNullOrEmpty

/**
### isDefined
> Returns `true` if the given input value is defined.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_value | any | Input value to check. |

#### Returns
| type | description |
| --- | --- |
| boolean | `true` if `typeof(input_value) !== 'undefined' && input_value !== null`; `false` otherwise. |

#### Throws
| code | type | condition |
| --- | --- | --- |

#### History
| version | change |
| --- | --- |
| 0.0.6 | WIP |
*/
function isDefined( input_value ){
	var _return = false;
	if( input_value != null ){ //if( typeof(input_value) !== 'undefined' && input_value !== null ){
		_return = true;
	}
	return _return;
}
/**
### istruthy
> Returns `true` if the given input value is defined.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_value | any | Input value to check. |

#### Returns
| type | description |
| --- | --- |
| boolean | `true` if `typeof(input_value) !== 'undefined' && input_value !== null`; `false` otherwise. |

#### Throws
| code | type | condition |
| --- | --- | --- |

#### History
| version | change |
| --- | --- |
| 0.0.6 | WIP |
*/
function istruthy( input_value ){
	var _return = false;
	if( input_value == true ){ //if( typeof(input_value) !== 'undefined' && input_value !== null ){
		_return = true;
	}
	return _return;
}
/**
### matchByKey
> Returns `true` if both objects have a property stictly-equal to one-another.

#### Parametres
| name | type | description |
| --- | --- | --- |
| key | any | The property key to compare between the object. |
| a | object | An object. |
| b | object | An object. |

#### Returns
| type | description |
| --- | --- |
| boolean | `true` if `a[key] === b[key]`; `false` otherwise. |

#### Throws
| code | type | condition |
| --- | --- | --- |

#### History
| version | change |
| --- | --- |
| 0.0.6 | WIP |
*/
function matchByKey( key, a, b ){
	//console.log( `matchByKey received: ${key} ${a} ${b}` );
	var _return = false;
	if( a[key] === b[key] ){
		_return = true;
	}
	return _return;
}
/**
### isStrictlyEqualByPropertiesAtPath
> Like [matchByKey](#matchByKey) but the key can be any [lodash `get` compatible](https://lodash.com/docs/4.17.15#get) property path.

#### Parametres
| name | type | description |
| --- | --- | --- |
| property_path | any | The property path to compare between the object. |
| a | object | An object. |
| b | object | An object. |

#### Returns
| type | description |
| --- | --- |
| boolean | `true` if `_.get( a, property_path ) === _.get( b, property_path )`; `false` otherwise. |

#### Throws
| code | type | condition |
| --- | --- | --- |

#### History
| version | change |
| --- | --- |
| 0.0.6 | WIP |
*/
function isStrictlyEqualByPropertiesAtPath( property_path, a, b ){
	var _return = false;
	if( _.get( a, property_path ) === _.get( b, property_path ) ){
		_return = true;
	}
	return _return;
}
/**
### isStrictlyEqualByPropertiesAtPaths
> Like [isStrictlyEqualByPropertiesAtPath](#isStrictlyEqualByPropertiesAtPath) but the property path can differ between the two objects.

#### Parametres
| name | type | description |
| --- | --- | --- |
| a_path | any | The property path to compare between the object. |
| b_path | any | The property path to compare between the object. |
| a | object | An object. |
| b | object | An object. |

#### Returns
| type | description |
| --- | --- |
| boolean | `true` if `_.get( a, a_path ) === _.get( b, b_path )`; `false` otherwise. |

#### Throws
| code | type | condition |
| --- | --- | --- |

#### History
| version | change |
| --- | --- |
| 0.0.6 | WIP |
*/
function isStrictlyEqualByPropertiesAtPaths( a_path, b_path, a, b ){
	var _return = false;
	if( _.get( a, a_path ) === _.get( b, b_path ) ){
		_return = true;
	}
	return _return;
}
/**
### copyProperty
> Copies the value at the source property path to the destination property path on the given input object.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_object | object | The input object. |
| source_path | string | The source property path. |
| dest_path | string | The destinatio property path. |

#### Returns
| type | description |
| --- | --- |

#### Throws
| code | type | condition |
| --- | --- | --- |

#### History
| version | change |
| --- | --- |
| 0.0.6 | WIP |
*/
function copyProperty( input_object, source_path, dest_path ){
	return _.set( input_object, dest_path, _.get( input_object, source_path ) );
}
/**
### multiMerge
> Combines the properties of two objects turning a property into a unique array of the value differs between the two objects.

#### Parametres
| name | type | description |
| --- | --- | --- |
| a_object | object | The first input object. |
| b_object | object | The second input object. |

#### Returns
| type | description |
| --- | --- |
| object | A new object combining, and possibly array-ifying, the properties of both input objects. |

#### Throws
| code | type | condition |
| --- | --- | --- |

#### History
| version | change |
| --- | --- |
| 0.0.6 | WIP |
*/
function multiMerge( a_object, b_object ){
	var _return = {};
	var keys_array = Object.keys( a_object );
	keys_array = keys_array.concat( Object.keys( b_object ) );
	for( const key of keys_array ){
		var values_array = [];
		if( a_object[key] != null ) values_array.push( a_object[key] );
		if( b_object[key] != null ) values_array.push( b_object[key] );
		values_array = _.uniq( _.flattenDeep( values_array ) );
		if( values_array.length === 1 ){
			_return[key] = values_array[0];
		} else if( values_array.length >= 2 ){
			_return[key] = values_array;
		} else /* c8 ignore start */{
			console.error( 'For key=%s, a_object=%o b_object=%o values_array=%o', key, a_object, b_object, values_array );
		} /* c8 ignore stop */
	}
	return _return;
}
/**
### formatObject
> Returns new object with properties from `input_object` but filtered and possibly renamed according to `format_spec`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_object | object | The object to be "reformatted". |
| format_spec | object | An object in which each key shares the name of a property from `input_object` and the value associated with that key indicates if and how it will be included in the returned object: a falsy value, indicates the property will be omitted from the new object; a truthy value indicates the respective property from `input_object` will be added to the new object unchanged; and a string-typed value indicates the new key name the property will be given in the returned object. |

#### Returns
| type | description |
| --- | --- |
| object | A new object, containing only the properties from `input_object` specified in `format_spec`, possibly renamed. |

#### Throws
| code | type | condition |
| --- | --- | --- |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
function formatObject( input_object, format_spec ){
	var _return = {};
	for( const key of Object.keys( input_object ) ){
		if( format_spec[key] ){ 
			if( typeof( format_spec[key] ) === 'string' ){
				_return[format_spec[key]] = input_object[key];
			} else{
				_return[key] = input_object[key];
			}
		}
	}
	return _return;
}
/**
### errorExpected
> Returns `true` if `received_error` matches `expected_error`; `false` otherwise.

#### Parametres
| name | type | description |
| --- | --- | --- |
| expected_error | Error\|Function | The error expected. \[default: { instanceOf: TypeError, code: 'ERR_INVALID_ARG_TYPE' }\] |
| received_error | Error | The error actually received.  |

#### Returns
| type | description |
| --- | --- |
| boolean | `true` if the errors match. |

#### History
| version | change |
| --- | --- |
| 0.1.0 | Rewrote to fix legacy code and work with cno-assert. |
| 0.0.6 | Copied from [cno-test](https://github.com/Anadian/cno-test) |
*/
function errorExpected( expected_error = { instanceOf: TypeError, code: 'ERR_INVALID_ARG_TYPE' }, received_error ){
	const FUNCTION_NAME = 'errorExpected';
	// Variables
	var _return = false;
	var return_error = null;
	var true_expected_error = null;
	//this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${arguments_array}`});
	//console.log( "%O %O", expected_error, received_error );
	// Parametre checks
	// Function
	if( typeof(expected_error) === 'function' ){
		_return = expected_error.call( null, received_error );
	} else{
		if( expected_error.instanceOf != null ){
			true_expected_error = Object.assign( expected_error, { constructor: expected_error.instanceOf, instanceOf: undefined } );
		} else{
			true_expected_error = expected_error;
		}
		try{
			assertExpectedError( received_error, true_expected_error );
			_return = true;
		} catch( error ){
			return_error = new Error( `${FUNCTION_NAME} caught error: ${error}` );
			return_error.cause = error;
			throw return_error;
		}
	}
	// Return
	return _return;
} // errorExpected
/**
### removeFromArrayAt
> Returns a new array containing only elements from before or after the given index of the given array.

#### Parametres
| name | type | description |
| --- | --- | --- |
| array | Array | The array to copy from; the original array is not mutated. |
| index | number | The index to be effectively removed from the new copy of the array. |

#### Returns
| type | description |
| --- | --- |
| Array | A new copy of the given array minus the element at the given index. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
function removeFromArrayAt( array, index ){
	return [ ...array.slice( 0, index ), ...array.slice( index + 1, array.length ) ];
}

export function compactSequenceThis( input_options ){
	const FUNCTION_NAME = 'conciseStringThis';
	const DEFAULT_OPTIONS = {
		before = 8,
		after = 8,
		includeType = true,
		includeLength = true,
		typeLengthSeparator = '\u00D7',
		pretextContentSeparator = '=',
		beginContent = '[',
		endContent = ']',
		elementSeparator = ' ',
		compactionSeparator = '...',
		typeEncoder = null,
		lengthEncoder = null,
		elementEncoder = null,
		subSelectFunction = returnNull
	};
	var _return = '';
	var options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS, ( input_options ) => {
		var _return = { ...input_options };
		if( Buffer.isBuffer( this ) === true ){
			_return.isDiscrete = true;
			_return.subSelectFunction = this.subarray.bind( this );
			_return.inputType = 'Buffer';
		} else if( typeof( this ) === 'string' ){
			_return.isDiscrete = false;
			_return.subSelectFunction = this.substring.bind( this );
			_return.inputType = 'String';
		} else if( ArrayBuffer.isView( this ) === true ){
			_return.isDiscrete = true;
			_return.subSelectFunction = this.subarray.bind( this );
			_return.inputType = 'ArrBuf';
		} else if( Array.isArray( this ) === true ){
			_return.isDiscrete = true;
			_return.subSelectFunction = this.slice.bind( this );
			_return.inputType = 'Array';
		}
		return _return;
	} );
	var length = 0;
	if( options.validationFunction( options ) === true ){
		length = this.length;
		if( options.includeType && options.includeLength ){
			_return += options.inputType;
			_return += '\u00D7';
			_return += length;
			_return += '=';
		} else if( options.includeType === true ){
			_return += options.inputType;
			_return += '=';
		} else if( options.includeLength === true ){
			_return += length;
			_return += '=';
		}
		if( options.isDiscrete === true ){
			_return += '[';
		} else{
			_return += '\'';
		}
		if( options.includeSpace ) _return += ' ';
		if( length <= ( options.before + options.after ) ){ // Full

		} else{ // Compact
			pre = options.subSelectFunction( 0, options.before );
			post = options.subSelectFunction( ( length - options.after ), length );


		}


const NAMESPACE = {};
Object.defineProperties( NAMESPACE, {
	SORT_FUNCTIONS: {
		value: SORT_FUNCTIONS,
		enumerable: true
	},
	annotateThis: {
		value: annotateThis,
		enumerable: true
	},
	inspThis: {
		value: inspThis,
		enumerable: true
	},
	getAnnotatedObject: {
		value: getAnnotatedObject,
		enumerable: true
	},
	isStrictlyNotEqual: {
		value: isStrictlyNotEqual,
		enumerable: true
	},
	isNullOrEmpty: {
		value: isNullOrEmpty,
		enumerable: true
	},
	isDefined: {
		value: isDefined,
		enumerable: true
	},
	matchByKey: {
		value: matchByKey,
		enumerable: true
	},
	isStrictlyEqualByPropertiesAtPath: {
		value: isStrictlyEqualByPropertiesAtPath,
		enumerable: true
	},
	isStrictlyEqualByPropertiesAtPaths: {
		value: isStrictlyEqualByPropertiesAtPaths,
		enumerable: true
	},
	copyProperty: {
		value: copyProperty,
		enumerable: true
	},
	multiMerge: {
		value: multiMerge,
		enumerable: true
	},
	formatObject: {
		value: formatObject,
		enumerable: true
	},
	errorExpected: {
		value: errorExpected,
		enumerable: true
	},
	removeFromArrayAt: {
		value: removeFromArrayAt,
		enumerable: true
	},
} );

export { NAMESPACE as default, SORT_FUNCTIONS, annotateThis, inspThis, getAnnotatedObject, isStrictlyNotEqual, isNullOrEmpty, isDefined, matchByKey, isStrictlyEqualByPropertiesAtPath, isStrictlyEqualByPropertiesAtPaths, copyProperty, multiMerge, formatObject, errorExpected, removeFromArrayAt };

// cno-utility.js EOF

