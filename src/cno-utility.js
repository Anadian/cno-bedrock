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

/**
### compactSequenceThis
> Returns a concise string representation of `this` when it is a `Buffer`, a typed array, an `Array`, or a string. The representation has the form `Type#Length=[ elements ]` for discrete sequences and `Type#Length='elements'` for strings, showing the first `before` and last `after` elements with a compaction marker between them when elements are omitted.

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
| before | number | 8 | The number of elements to include from the start of the sequence. |
| after | number | 8 | The number of elements to include from the end of the sequence. |
| includeType | boolean | true | Whether to include the receiver type in the pretext. |
| includeLength | boolean | true | Whether to include the sequence length in the pretext. |
| typeLengthSeparator | string | '#' | The separator between the type and length in the pretext. |
| pretextContentSeparator | string | '=' | The separator between the pretext and the content. |
| beginContent | string\|null | null | The opening delimiter; dynamically defaults to `'['` for discrete sequences and `'\''` for strings. |
| endContent | string\|null | null | The closing delimiter; dynamically defaults to `']'` for discrete sequences and `'\''` for strings. |
| elementSeparator | string\|null | null | The separator between elements; dynamically defaults to `' '` for discrete sequences, `''` for UTF-8 strings, and `' '` for strings in other encodings. |
| compactionSeparator | string | '...' | The marker inserted where elements are omitted. |
| includeSpace | boolean\|null | null | Whether to pad the content with a space just inside the delimiters; dynamically defaults to `true` for discrete sequences and `false` for strings. |
| elementEncoding | string\|null | null | How to encode each element: `'decimal'`, `'utf8'` (or `'utf-8'`), or `'hexadecimal'` (or `'hex'`); dynamically defaults to `'decimal'` for discrete sequences and `'utf8'` for strings. |
| typeEncoder | function\|null | null | A function that receives the receiver type and returns the text to use in its place. |
| lengthEncoder | function\|null | null | A function that receives the sequence length and returns the text to use in its place. |
| elementEncoder | function\|null | null | A function that receives an element and returns the text to use in its place; overrides `elementEncoding`. |

> String receivers are treated as sequences of Unicode code points, so `length`, `before`, and `after` count code points rather than UTF-16 code units. Numeric `utf8` encoding renders each element as the Unicode character with the same code point; for byte sequences this is useful for ASCII and Latin-1 data, but it is not a multi-byte UTF-8 decoder. Hexadecimal numbers are prefixed with `0x`.

#### Returns
| type | description |
| --- | --- |
| string | The concise representation, for example `Buffer#20=[ 0 1 2 3 4 5 6 7 ... 12 13 14 15 16 17 18 19 ]`. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if the receiver is not a `Buffer`, typed array, `Array`, or string, or if an option has the wrong type. |
| 'ERR_INVALID_ARG_VALUE' | TypeError | Thrown if `before` or `after` is not a non-negative integer, or if `elementEncoding` is unsupported. |

#### History
| version | change |
| --- | --- |
| 0.1.2 | Implemented. |
| 0.1.1 | WIP |
*/
function compactSequenceThis( input_options = {} ){
	const FUNCTION_NAME = 'compactSequenceThis';
	const DEFAULT_OPTIONS = {
		before: 8,
		after: 8,
		includeType: true,
		includeLength: true,
		typeLengthSeparator: '#',
		pretextContentSeparator: '=',
		beginContent: null,
		endContent: null,
		elementSeparator: null,
		compactionSeparator: '...',
		includeSpace: null,
		elementEncoding: null,
		typeEncoder: null,
		lengthEncoder: null,
		elementEncoder: null,
		subSelectFunction: null,
		isDiscrete: null,
		inputType: null
	};
	var _return = '';
	var return_error = null;
	var options = {};
	var length = 0;
	var is_discrete = false;
	var input_type = '';
	var sub_select_function = null;
	var code_points_array = null;
	var type_text = '';
	var length_text = '';
	var inner_content = '';
	var content_parts_array = [];
	var pre_elements_array = [];
	var post_elements_array = [];
	var encode_element = null;
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: 'received.'});
	// Parametre checks
	if( input_options !== null && typeof( input_options ) !== 'object' ){
		return_error = new TypeError('Param "input_options" is not of type object.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	// Receiver detection
	if( Buffer.isBuffer( this ) === true ){
		is_discrete = true;
		input_type = 'Buffer';
		length = this.length;
		sub_select_function = this.subarray.bind( this );
	} else if( typeof( this ) === 'string' ){
		is_discrete = false;
		input_type = 'String';
		code_points_array = Array.from( this, ( character ) => character.codePointAt( 0 ) );
		length = code_points_array.length;
		sub_select_function = ( start, end ) => code_points_array.slice( start, end );
	} else if( ArrayBuffer.isView( this ) === true && typeof( this.subarray ) === 'function' ){
		is_discrete = true;
		input_type = this.constructor?.name ?? 'TypedArray';
		length = this.length;
		sub_select_function = this.subarray.bind( this );
	} else if( Array.isArray( this ) === true ){
		is_discrete = true;
		input_type = 'Array';
		length = this.length;
		sub_select_function = this.slice.bind( this );
	} else{
		return_error = new TypeError('The receiver is not a Buffer, typed array, Array, or string.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	// Options
	options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS, ( input_options ) => {
		var _return = { ...input_options };
		_return.isDiscrete = is_discrete;
		_return.inputType = input_type;
		_return.subSelectFunction = sub_select_function;
		return _return;
	} );
	// Internal options are always derived from the receiver.
	options.isDiscrete = is_discrete;
	options.inputType = input_type;
	options.subSelectFunction = sub_select_function;
	// Type-dependent defaults
	if( options.beginContent === null || options.beginContent === undefined ){
		options.beginContent = is_discrete === true ? '[' : '\'';
	}
	if( options.endContent === null || options.endContent === undefined ){
		options.endContent = is_discrete === true ? ']' : '\'';
	}
	if( options.includeSpace === null || options.includeSpace === undefined ){
		options.includeSpace = is_discrete;
	}
	if( options.elementEncoding === null || options.elementEncoding === undefined ){
		options.elementEncoding = is_discrete === true ? 'decimal' : 'utf8';
	}
	// Option validation
	if( typeof( options.before ) !== 'number' ){
		return_error = new TypeError('Option "before" is not of type number.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( Number.isInteger( options.before ) !== true || options.before < 0 ){
		return_error = new TypeError('Option "before" is not a non-negative integer.');
		return_error.code = 'ERR_INVALID_ARG_VALUE';
		throw return_error;
	}
	if( typeof( options.after ) !== 'number' ){
		return_error = new TypeError('Option "after" is not of type number.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( Number.isInteger( options.after ) !== true || options.after < 0 ){
		return_error = new TypeError('Option "after" is not a non-negative integer.');
		return_error.code = 'ERR_INVALID_ARG_VALUE';
		throw return_error;
	}
	if( typeof( options.includeType ) !== 'boolean' ){
		return_error = new TypeError('Option "includeType" is not of type boolean.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof( options.includeLength ) !== 'boolean' ){
		return_error = new TypeError('Option "includeLength" is not of type boolean.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof( options.includeSpace ) !== 'boolean' ){
		return_error = new TypeError('Option "includeSpace" is not of type boolean.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof( options.typeLengthSeparator ) !== 'string' ){
		return_error = new TypeError('Option "typeLengthSeparator" is not of type string.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof( options.pretextContentSeparator ) !== 'string' ){
		return_error = new TypeError('Option "pretextContentSeparator" is not of type string.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof( options.beginContent ) !== 'string' ){
		return_error = new TypeError('Option "beginContent" is not of type string.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof( options.endContent ) !== 'string' ){
		return_error = new TypeError('Option "endContent" is not of type string.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof( options.compactionSeparator ) !== 'string' ){
		return_error = new TypeError('Option "compactionSeparator" is not of type string.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof( options.elementEncoding ) !== 'string' ){
		return_error = new TypeError('Option "elementEncoding" is not of type string.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	options.elementEncoding = options.elementEncoding.toLowerCase();
	if( options.elementEncoding === 'utf-8' ){
		options.elementEncoding = 'utf8';
	}
	if( options.elementEncoding === 'hex' ){
		options.elementEncoding = 'hexadecimal';
	}
	if( options.elementEncoding !== 'decimal' && options.elementEncoding !== 'utf8' && options.elementEncoding !== 'hexadecimal' ){
		return_error = new TypeError(`Unsupported element encoding: '${options.elementEncoding}'.`);
		return_error.code = 'ERR_INVALID_ARG_VALUE';
		throw return_error;
	}
	if( options.typeEncoder !== null && typeof( options.typeEncoder ) !== 'function' ){
		return_error = new TypeError('Option "typeEncoder" is not of type function.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( options.lengthEncoder !== null && typeof( options.lengthEncoder ) !== 'function' ){
		return_error = new TypeError('Option "lengthEncoder" is not of type function.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( options.elementEncoder !== null && typeof( options.elementEncoder ) !== 'function' ){
		return_error = new TypeError('Option "elementEncoder" is not of type function.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( options.elementSeparator === null || options.elementSeparator === undefined ){
		if( is_discrete === true || typeof( options.elementEncoder ) === 'function' || options.elementEncoding !== 'utf8' ){
			options.elementSeparator = ' ';
		} else{
			options.elementSeparator = '';
		}
	}
	if( typeof( options.elementSeparator ) !== 'string' ){
		return_error = new TypeError('Option "elementSeparator" is not of type string.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof( options.validationFunction ) !== 'function' ){
		return_error = new TypeError('Option "validationFunction" is not of type function.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	// Element encoding
	encode_element = function( element ){
		var _value = '';
		if( typeof( options.elementEncoder ) === 'function' ){
			_value = String( options.elementEncoder( element ) );
		} else if( options.elementEncoding === 'decimal' ){
			_value = String( element );
		} else if( options.elementEncoding === 'utf8' ){
			if( typeof( element ) === 'number' || typeof( element ) === 'bigint' ){
				var code_point = Number( element );
				if( Number.isInteger( code_point ) === true && code_point >= 0 && code_point <= 0x10FFFF ){
					_value = String.fromCodePoint( code_point );
				} else{
					_value = String( element );
				}
			} else{
				_value = String( element );
			}
		} else if( options.elementEncoding === 'hexadecimal' ){
			if( typeof( element ) === 'bigint' ){
				_value = ( element < 0n ? '-' : '' ) + '0x' + ( element < 0n ? -element : element ).toString( 16 );
			} else if( typeof( element ) === 'number' && Number.isFinite( element ) === true ){
				_value = ( element < 0 ? '-' : '' ) + '0x' + Math.trunc( Math.abs( element ) ).toString( 16 );
			} else{
				_value = String( element );
			}
		}
		return _value;
	};
	// Function
	if( options.noop !== true && options.validationFunction( options ) === true ){
		// Pretext
		if( options.includeType === true ){
			type_text = String( options.inputType );
			if( typeof( options.typeEncoder ) === 'function' ){
				type_text = String( options.typeEncoder( type_text ) );
			}
		}
		if( options.includeLength === true ){
			length_text = String( length );
			if( typeof( options.lengthEncoder ) === 'function' ){
				length_text = String( options.lengthEncoder( length ) );
			}
		}
		if( options.includeType === true && options.includeLength === true ){
			_return += type_text + options.typeLengthSeparator + length_text + options.pretextContentSeparator;
		} else if( options.includeType === true ){
			_return += type_text + options.pretextContentSeparator;
		} else if( options.includeLength === true ){
			_return += length_text + options.pretextContentSeparator;
		}
		// Content
		if( length <= ( options.before + options.after ) ){ // Full
			pre_elements_array = options.subSelectFunction( 0, length );
			content_parts_array = Array.from( pre_elements_array, encode_element );
		} else{ // Compact
			pre_elements_array = options.subSelectFunction( 0, options.before );
			post_elements_array = options.subSelectFunction( ( length - options.after ), length );
			content_parts_array = Array.from( pre_elements_array, encode_element );
			content_parts_array.push( options.compactionSeparator );
			content_parts_array = content_parts_array.concat( Array.from( post_elements_array, encode_element ) );
		}
		inner_content = content_parts_array.join( options.elementSeparator );
		if( options.includeSpace === true && inner_content.length > 0 ){
			inner_content = ' ' + inner_content + ' ';
		}
		_return += options.beginContent + inner_content + options.endContent;
	}
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // compactSequenceThis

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
	compactSequenceThis: {
		value: compactSequenceThis,
		enumerable: true
	},
} );

export { NAMESPACE as default, SORT_FUNCTIONS, annotateThis, inspThis, getAnnotatedObject, isStrictlyNotEqual, isNullOrEmpty, isDefined, matchByKey, isStrictlyEqualByPropertiesAtPath, isStrictlyEqualByPropertiesAtPaths, copyProperty, multiMerge, formatObject, errorExpected, removeFromArrayAt, compactSequenceThis };

// cno-utility.js EOF

