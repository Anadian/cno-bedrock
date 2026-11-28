#!/usr/bin/env node
/**
# [cno-bytes.js](src/cno-bytes.js)
> `cno-bytes`: micropackage for byte string, AOB and bitwise manipulations.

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
	import deriveOptions from './cno-options.js';
	import Base64 from './cno-base64.js';
	import SHA256 from './cno-sha2-256.js';
	//## Standard
	//## External
//# Constants
const FILENAME = 'cno-bytes.js';
//## Errors

//# Global Variables
/**## Functions*/
/**
### getBase16FromBuffer
> Returns a Base16 string with optional URL-safe alphabet, padding, and MultiBase prefix.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_buffer | Buffer | The Node Buffer to convert to Base16.  |
| input_options | object | Run-time options. \[default: {}\] |

##### `options` Properties
| name | type | default | description |
| noop | boolean | false | Skip primary functionality. |
| noDefaults | boolean | false | Don't apply static default options. |
| noDynamic | boolean | false | Don't apply dynamic default options. |
| uppercase | boolean | true | Whether to encode the string using uppercase letters A-F.  |
| space | boolean | false | Whether to add a space between each byte (every two digits). |
| prefix | boolean | false | True to prefix the returned string with the respective [MultiBase](https://github.com/multiformats/multibase) code. |

#### Returns
| type | description |
| --- | --- |
| string | The Base16-encoded string. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.0.1 | WIP |
*/
function getBase16FromBuffer( input_buffer, input_options = {} ){
	const FUNCTION_NAME = 'getBase16FromBuffer';
	const DEFAULT_OPTIONS = {
		uppercase: true, 
		space: false,
		prefix: false,
	};//Variables
	var arguments_array = Array.from(arguments);
	var _return = '';
	var return_error = null;
	var options = {};
	var base16_string = '';
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${arguments_array}`});
	//Parametre checks
	if( Buffer.isBuffer(input_buffer) === false ){
		return_error = new TypeError('Param "input_buffer" is not of type Buffer.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof(input_options) !== 'object' ){
		return_error = new TypeError('Param "input_options" is not of type object.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}

	// Options
	options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS );
	if( options.noop !== true ){
		// Function
		base16_string = input_buffer.toString( 'hex' );
		if( options.uppercase === true ){
			base16_string = base16_string.toUpperCase();
		}
		if( options.space === true ){
			base16_string = base16_string.replaceAll( /([0-9A-Fa-f]{2})/g, "$1 " ).trimEnd();
		}
		if( options.prefix === true ){
			if( options.uppercase === true ){
				base16_string = 'F' + base16_string;
			} else{
				base16_string = 'f' + base16_string;
			}
		}
		_return = base16_string;
	} // noop
	//Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // getBase16FromBuffer

/**
### getBufferFromBase16
> Returns a Node Buffer for the given Base16-encoded string with automatic MultiBase prefix removal.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_string | object | The Base16-encoded string.  |
| input_options | object | Run-time options. \[default: {}\] |

##### `options` Properties
| name | type | default | description |
| space | boolean | false | When `true`, remove spaces from the input string before conversion. |
| prefix | boolean | false | Set to `true`, to remove a MultiBase prefix from the input string. |

#### Returns
| type | description |
| --- | --- |
| Buffer | A Node buffer of the data encoded in the given Base16 string. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.0.1 | WIP |
*/
function getBufferFromBase16( input_string, input_options = {} ){
	const FUNCTION_NAME = 'getBufferFromBase16';
	const DEFAULT_OPTIONS = {
		space: false,
		prefix: false, // Set to `true`, to remove a MultiBase prefix from the input string.
	};
	//Variables
	var arguments_array = Array.from(arguments);
	var _return = null;
	var return_error = null;
	var options = {};
	var base16_string = '';
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${arguments_array}`});
	//Parametre checks
	if( typeof(input_string) !== 'string' ){
		return_error = new TypeError('Param "input_string" is not of type object.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	} else if( input_string == '' ){
		return_error = new Error(`Param "input_string" is an empty string`);
		return_error.code = 'ERR_INVALID_ARG_VALUE';
		throw return_error;
	}
	if( typeof(input_options) !== 'object' ){
		return_error = new TypeError('Param "input_options" is not of type object.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}

	// Options
	options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS );
	if( options.noop !== true ){
		// Function
		if( options.space === true ){
			base16_string = input_string.replaceAll( ' ', '' );
		} else{
			base16_string = input_string;
		}
		if( options.prefix === true ){
			base16_string = base16_string.slice( 1 );
		}
		try{
			_return = Buffer.from( base16_string, 'hex' );
		} catch(error) /* c8 ignore start */ {
			return_error = new Error(`Buffer.from threw an error: ${error}`);
			throw return_error;
		} /* c8 ignore stop */
	} // noop
	//Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // getBufferFromBase16

/**
### deriveAOBStringFromSamplesArray
> Derives a single [array-of-bytes](https://en.wikipedia.org/wiki/Array_of_bytes)-style pattern string from an array of equal-length sample strings by comparing each character position across all samples: positions where every sample agrees keep that character, while positions where any sample differs are replaced with `'x'` \(the conventional AOB wildcard\).

#### Parametres
| name | type | description |
| --- | --- | --- |
| samples_array | Array | An array of strings to compare, position by position; only the length of the first sample is considered. |

#### Returns
| type | description |
| --- | --- |
| string | The derived pattern string, as long as `samples_array[0]`. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if `samples_array` is `null`, `undefined`, or not an `Array`. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Fixed the `for( const letter = 0; ... )` loop bug and added documentation. |
| 0.0.1 | WIP |
*/
function deriveAOBStringFromSamplesArray( samples_array ){
	const FUNCTION_NAME = 'deriveAOBStringFromSamplesArray';
	var _return = null;
	var return_error = null;
	// Variables
	var difference_counter = 0;
	var aob_string = '';
	// Parametre checks
	if( samples_array == null || Array.isArray(samples_array) === false ){
		return_error = new TypeError('Error: param "samples_array" is either null or not an Array.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	
	// Function
	for( let letter = 0; letter < samples_array[0].length; letter++ ){
		difference_counter = 0;
		for( let sample_index = 1; sample_index < samples_array.length; sample_index++ ){
			if( samples_array[0][letter] !== samples_array[sample_index][letter] ){
				difference_counter++;
			}
		}
		if( difference_counter === 0 ){
			aob_string += samples_array[0][letter];
		} else{
			aob_string += 'x';
		}
	}
	// Return
	_return = aob_string;
	return _return;
}
/**
### AOB
> Smart constructor for a string-like object for representing AOB strings.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: {}\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |

#### Returns
| type | description |
| --- | --- |
| AOB | A string-like object for representing AOBs. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.0.1 | WIP |
*/
function AOB( input_options = {} ){
	if( !new.target ){
		return new AOB( input_options );
	}
	// Constants
	const FUNCTION_NAME = 'AOB';
	const DEFAULT_OPTIONS = {
	};// Variables
	var _return = this;
	var return_error = null;
	// Public Properties
	Object.defineProperties( this, {
		name: {
			value: '',
			writable: true,
			enumerable: true
		},
		string: {
			value: '',
			enumerable: true,
			writable: true
		},
		inputLength: {
			value: 0,
			writable: true,
			enumerable: true
		},
		outputLength: {
			value: 0,
			writable: true,
			enumerable: true
		},
		samplesArray: {
			value: [],
			writable: true,
			enumerable: true
		}
	} );
	// Parametre checks
	if( typeof(input_options) !== 'object' ){
		return_error = new TypeError('Param "input_options" is not of type object.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}

	// Options
	var options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS );
	// Function
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // AOB

export * from './cno-base64.js';
export * from './cno-sha2-256.js';

const NAMESPACE = {};
Object.defineProperties( NAMESPACE, {
	getBase16FromBuffer: {
		value: getBase16FromBuffer,
		enumerable: true
	},
	getBufferFromBase16: {
		value: getBufferFromBase16,
		enumerable: true
	},
	deriveAOBStringFromSamplesArray: {
		value: deriveAOBStringFromSamplesArray,
		enumerable: true
	},
	AOB: {
		value: AOB,
		enumerable: true
	},
	base64: {
		value: Base64,
		enumerable: true
	},
	sha256: {
		value: SHA256,
		enumerable: true
	}
} );

export{ NAMESPACE as default, getBase16FromBuffer, getBufferFromBase16, deriveAOBStringFromSamplesArray, AOB, Base64 as base64, SHA256 as sha256 };

if( process.argv.length > 2 ){
	var buf = getBufferFromBase16( process.argv[2] );
	console.log( buf.toString() );
}
// cno-bytes.js EOF

