#!/usr/bin/env node
/**
# [cno-files.js](src/cno-files.js)
> Micropackage: FileSystem-related convenience functions.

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
	import deriveOptions from './cno-options.js';
	import { getSHA256FromFilePath, getBase16FromBuffer, getBase64FromBuffer } from './cno-bytes.js';
	import { isDefined } from './cno-utility.js';
	import TimedCacheMap from './cno-timed-cache-map.js';
	//## Standard
	import FSNS from 'node:fs/promises';
	import PathNS from 'node:path';
	import URLNS from 'node:url';
	import OSNS from 'node:os';
	//## External
	import HJSON from 'hjson';

//# Constants
const FILENAME = 'cno-files.js';
//## Errors

//# Global Variables
/**## Functions*/
/**
### getHJSONFromPath
> Reads the file at the given path, parses its content as HJSON, and returns it as an object.

#### Parametres
| name | type | description |
| --- | --- | --- |
| path | string | The path of the file to parse.  |

#### Returns
| type | description |
| --- | --- |
| Promise<object> | A promise which resolves to the parsed object. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.0.1 | WIP |
*/
function getHJSONFromPath( path ){
	const FUNCTION_NAME = 'getHJSONFromPath';
	// Variables
	var _return = Promise.resolve(null);
	var return_error = null;
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${path}`});
	// Parametre checks
	if( typeof(path) !== 'string' ){
		return_error = new TypeError('Param "path" is not of type string.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}

	// Function
	_return = FSNS.readFile( path, 'utf8' ).then(
		( file_string ) => {
			try{
				_return = HJSON.parse( file_string );
			} catch( error ){
				return_error = new Error( `For path "${path}": HJSON.parse threw an error: ${error}`, { cause: error } );
				throw return_error;
			}
			return _return;
		},
		( error ) => {
			return_error = new Error( `For path "${path}": FSNS.readFile threw an error: ${error}`, { cause: error } );
			throw return_error;
		}
	);

	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // getHJSONFromPath
/**
### getHJSONFromObject
> Serialises the given object as [HJSON](https://hjson.github.io/) and returns the resulting string.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_object | object | The object to serialise. |
| hjson_stringify_options | object | Options passed to [HJSON.stringify](https://hjson.github.io/api.html#stringify). \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| string | The HJSON string representing the given object. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
function getHJSONFromObject( input_object, hjson_stringify_options = null ){
	var _return = null;
	var return_error = null;
	var effective_hjson_stringify_options = hjson_stringify_options ?? {
		bracesSameLine: true,
		quotes: 'all',
		separator: true,
		space: '\t'
	};
	try{
		_return = HJSON.stringify( input_object, effective_hjson_stringify_options );
	} catch( error )/* c8 ignore start */{
		return_error = new Error( `HJSON.stringify threw an error: ${error}`, { cause: error } );
		throw return_error;
	} /* c8 ignore stop */
	return _return;
}
/**
### writeHJSONToPath
> Serialises the given object as [HJSON](https://hjson.github.io/) and writes it to the given path.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_object | object | The object to serialise. \[default: null\] |
| path | string | The path of the file to write to. \[default: ''\] |

#### Returns
| type | description |
| --- | --- |
| Promise<void> | A promise which resolves when the file has been written. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
function writeHJSONToPath( input_object = null, path = '' ){
	var return_error = null;
	var _return = Promise.resolve(null).then( 
		() => {
			var hjson_string = getHJSONFromObject( input_object );
			return FSNS.writeFile( path, hjson_string, 'utf8' ).then(
				null,
				( error ) => {
					return_error = new Error( `FSNS.writeFile rejected with error: ${error}`, { cause: error } );
					throw return_error;
				}
			);
		},
		null
	).then(
		null,
		( error ) => {
			return_error = new Error( `For path "${path}": ${error}`, { cause: error } );
			throw return_error;
		}
	);
	return _return;
}
/**
### getDirentArrayFromDirectoryPath
> Reads the directory at the given path and returns an array of [`Dirent`](https://nodejs.org/api/fs.html#class-dirent) objects describing its entries.

#### Parametres
| name | type | description |
| --- | --- | --- |
| path | string | The path of the directory to read. \[default: ''\] |
| input_options | object | Run-time options. \[default: null\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |
| encoding | string | 'utf8' | The encoding to use for the entry names. |
| withFileTypes | boolean | true | Must be `true`; the returned array contains `Dirent` objects rather than plain name strings. |

#### Returns
| type | description |
| --- | --- |
| Promise<Array> | A promise which resolves to an array of `Dirent` objects. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |
| 'ERR_INVALID_ARG_VALUE' | TypeError | Thrown if `options.withFileTypes` is not `true`. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Added `input_options` and the `withFileTypes` requirement. |
| 0.0.1 | WIP |
*/
function getDirentArrayFromDirectoryPath( path = '', input_options = null ){
	const FUNCTION_NAME = 'getDirentArrayFromDirectoryPath';
	const DEFAULT_OPTIONS = {
		encoding: 'utf8', // The encoding to use for the entry names.
		withFileTypes: true // Must be `true`; the returned array contains `Dirent` objects rather than plain name strings.
	};// Variables
	var _return = null;
	var return_error = null;
	var options = {};
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${path}`});
	// Parametre checks
	if( typeof(path) !== 'string' ){
		return_error = new TypeError('Param "path" is not of type string.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	// Options
	options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS );
	if( options.withFileTypes !== true ){
		return_error = new TypeError('Option "withFileTypes" must be `true`; this function only returns `Dirent` objects.');
		return_error.code = 'ERR_INVALID_ARG_VALUE';
		throw return_error;
	}
	// Function
	_return = FSNS.readdir( path, { encoding: options.encoding, withFileTypes: true } ).then(
		null,
		( error ) => {
			return_error = new Error( `For path "${path}": FSNS.readdir rejected with error: ${error}`, { cause: error } );
			throw return_error;
		}
	);
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
}
/**
### getUnixTypeFromStatObject
> Returns a string describing the kind of filesystem entry a [`stat`](https://nodejs.org/api/fs.html#class-stats) object represents, e.g. `'file'` or `'directory'`, by [resolving the type bitflags in its `mode`](https://nodejs.org/api/fs.html#file-type-constants). Works with both number- and `BigInt`-valued stat objects.

#### Parametres
| name | type | description |
| --- | --- | --- |
| stat_object | object | The stat object to inspect. |

#### Returns
| type | description |
| --- | --- |
| string | One of `'fifo'`, `'character-device'`, `'directory'`, `'block-device'`, `'file'`, `'symbolic-link'`, `'socket'`, or `'unknown'`. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Handles `BigInt` modes and non-object input; WIP |
*/
function getUnixTypeFromStatObject( stat_object ){
	var _return = 'unknown';
	var mode_number = Number( stat_object?.mode ?? Number.NaN );
	if( Number.isNaN( mode_number ) === true ){
		return _return;
	}
	switch( ( mode_number & FSNS.constants.S_IFMT ) ){
		case FSNS.constants.S_IFIFO: _return = 'fifo'; break;
		case FSNS.constants.S_IFCHR: _return = 'character-device'; break;
		case FSNS.constants.S_IFDIR: _return = 'directory'; break;
		case FSNS.constants.S_IFBLK: _return = 'block-device'; break;
		case FSNS.constants.S_IFREG: _return = 'file'; break;
		case FSNS.constants.S_IFLNK: _return = 'symbolic-link'; break;
		case FSNS.constants.S_IFSOCK: _return = 'socket'; break;
		default: _return = 'unknown'; break;
	}
	return _return;
}
/**
### getUnixTypeFromDirentObject
> Returns a string describing the kind of filesystem entry the given [`Dirent`](https://nodejs.org/api/fs.html#class-dirent) object represents, e.g. `'file'` or `'directory'`. The type is taken directly from the `Dirent`'s own type-test methods so symlinks are classified as symlinks, not by their targets.

#### Parametres
| name | type | description |
| --- | --- | --- |
| dirent_object | object | The `Dirent`-like object to inspect; anything with the standard `Dirent` type-test methods (`isFile`, `isDirectory`, `isSymbolicLink`, `isFIFO`, `isCharacterDevice`, `isBlockDevice`, `isSocket`) will do. |

#### Returns
| type | description |
| --- | --- |
| string | One of `'file'`, `'directory'`, `'symbolic-link'`, `'fifo'`, `'character-device'`, `'block-device'`, `'socket'`, or `'unknown'`. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Simplified to a flat chain of type tests, handling `Dirent`-like objects and non-objects; WIP |
*/
function getUnixTypeFromDirentObject( dirent_object ){
	var _return = 'unknown';
	if( typeof( dirent_object?.isFile ) !== 'function' ){
		return _return;
	}
	if( dirent_object.isFile() === true ) _return = 'file';
	else if( dirent_object.isDirectory() === true ) _return = 'directory';
	else if( dirent_object.isSymbolicLink() === true ) _return = 'symbolic-link';
	else if( dirent_object.isFIFO() === true ) _return = 'fifo';
	else if( dirent_object.isCharacterDevice() === true ) _return = 'character-device';
	else if( dirent_object.isBlockDevice() === true ) _return = 'block-device';
	else if( dirent_object.isSocket() === true ) _return = 'socket';
	else _return = 'unknown';
	return _return;
}
/**
### getPathFromDirentObject
> Returns the full path of the entry described by the given [`Dirent`](https://nodejs.org/api/fs.html#class-dirent) object, made by joining the dirent's parent directory path with its name.

#### Parametres
| name | type | description |
| --- | --- | --- |
| dirent_object | object | The `Dirent` object to use; must have `parentPath` (or, on older versions of NodeJS, `path`) and `name` properties. |

#### Returns
| type | description |
| --- | --- |
| string | The joined path of the entry. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Falls back to the legacy `path` property; WIP |
*/
function getPathFromDirentObject( dirent_object ){
	var _return = null;
	var return_error = null;
	// Parametre checks
	if( typeof( dirent_object ) !== 'object' || dirent_object === null ){
		return_error = new TypeError('Param "dirent_object" is not of type object.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	// Function
	try{
		_return = PathNS.join( dirent_object.parentPath ?? dirent_object.path, dirent_object.name );
	} catch(error) /* c8 ignore start */{
		return_error = new Error(`PathNS.join threw an error: ${error}`, { cause: error });
		throw return_error;
	} /* c8 ignore stop */
	return _return;
}
/**
### isExcludedFromPath
> Returns `true` if the given entry name or root-relative path matches any of the given `RegExp`s.

#### Parametres
| name | type | description |
| --- | --- | --- |
| name | string | The name of the entry, e.g. `'node_modules'`. |
| relative_path | string | The path of the entry relative to the root of the tree, e.g. `'packages/core/node_modules'`. |
| exclude_regexp_array | Array | An array of `RegExp` objects to test the name and path against. \[default: []\] |

#### Returns
| type | description |
| --- | --- |
| boolean | `true` if `name` or `relative_path` matches any of the `RegExp`s; `false` otherwise. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Introduced. |
*/
function isExcludedFromPath( name, relative_path, exclude_regexp_array = [] ){
	for( const regexp of exclude_regexp_array ){
		if( regexp.test( name ) === true ){
			return true;
		}
		if( regexp.test( relative_path ) === true ){
			return true;
		}
	}
	return false;
}
/**
### addSizes
> Adds two apparent-size values together, supporting any mix of number- and `BigInt`-valued sizes (as produced by `stat`ing with `bigint: true`).

#### Parametres
| name | type | description |
| --- | --- | --- |
| a | number\|BigInt | The first augend; `null` and `undefined` are treated as `0`. |
| b | number\|BigInt | The second augend; `null` and `undefined` are treated as `0`. |

#### Returns
| type | description |
| --- | --- |
| number\|BigInt | The sum; `BigInt` if either augend is a `BigInt`, number otherwise. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Introduced. |
*/
function addSizes( a, b ){
	var left = a ?? 0;
	var right = b ?? 0;
	if( typeof( left ) === 'bigint' || typeof( right ) === 'bigint' ){
		return BigInt( left ) + BigInt( right );
	}
	return left + right;
}
/**
### createChildThis
> Creates a new [TreeItem](#treeitem) with the given options and this item as its parent, and returns it. Meant to be used (via `TreeItem.prototype.createChildItem`) with `this` bound to a `TreeItem`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| child_options | object | Run-time options for the new child, as accepted by [TreeItem](#treeitem). \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| object | The new child `TreeItem`. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
function createChildThis( child_options = null ){
	var options = { ...( child_options ?? {} ), parentItem: this };
	return new TreeItem( options );
}
/**
### statThis
> [`stat`s](#statoptions) the path of the item bound to this function, storing the result in the item's `statObject` (from which `unixType` and `size` are derived) and resolving to the item. Meant to be used via `TreeItem.prototype.stat`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Options passed to [statOptions](#statoptions). \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| Promise<object> | A promise which resolves to the item itself. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Resolves to the item; attaches `cause`; WIP |
*/
function statThis( input_options = null ){
	const FUNCTION_NAME = 'statThis';
	var _return = null;
	var return_error = null;
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${this?.absolutePath}`});
	_return = statOptions( { ...( input_options ?? {} ), path: this.absolutePath } ).then(
		( stat_object ) => {
			this.statObject = stat_object;
			return this;
		},
		( error ) => {
			return_error = new Error( `For ${this.name ?? this.absolutePath}: statOptions rejected with error: ${error}`, { cause: error } );
			throw return_error;
		}
	);
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
}
/**
### hashThis
> Computes the [SHA2-256](https://en.wikipedia.org/wiki/SHA-2) hash digest of the file at the path of the item bound to this function, formats it, stores it in a property named after the hash algorithm (e.g. `sha256`), and resolves to the formatted hash string. Meant to be used via `TreeItem.prototype.hash`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: null\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |
| hashOptions | object | { hash: 'sha256', prefix: false } | `hash` names the hash algorithm; only `'sha256'` is currently supported. `prefix` is passed through to the hashing function to control the [MultiHash](https://multiformats.io/multihash/) prefix of the raw digest. |
| formatOptions | object | { format: 'base16', prefix: false } | `format` is either `'base16'` or `'base64'`; `prefix` and the remaining properties are passed through to [getBase16FromBuffer](https://github.com/Anadian/cno-bedrock/blob/main/src/cno-bytes.js) or [getBase64FromBuffer](https://github.com/Anadian/cno-bedrock/blob/main/src/cno-base64.js) to control the formatted output. |

#### Returns
| type | description |
| --- | --- |
| Promise<string> | A promise which resolves to the formatted hash string. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_VALUE' | TypeError | Thrown if `options.hashOptions.hash` isn't `'sha256'` or `options.formatOptions.format` isn't `'base16'`/`'base64'`. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Fixed option derivation, promise chaining, and added parametre checks; WIP |
*/
function hashThis( input_options = null ){
	const FUNCTION_NAME = 'hashThis';
	const DEFAULT_OPTIONS = {
		hashOptions: {
			hash: 'sha256', // The hash algorithm; only 'sha256' is currently supported.
			prefix: false // Whether to prefix the raw digest buffer with the MultiHash prefix code.
		},
		formatOptions: {
			format: 'base16', // 'base16' or 'base64'.
			prefix: false // Whether to prefix the formatted string.
		}
	};// Variables
	var _return = null;
	var return_error = null;
	var options = {};
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${this?.absolutePath}`});
	// Options
	options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS );
	options.hashOptions = options.hashOptions ?? DEFAULT_OPTIONS.hashOptions;
	options.formatOptions = options.formatOptions ?? DEFAULT_OPTIONS.formatOptions;
	if( options.validationFunction( options ) === true ){
		if( options.noop !== true ){
			// Parametre checks
			if( options.hashOptions.hash !== 'sha256' ){
				return_error = new TypeError(`Unsupported hash algorithm: '${options.hashOptions.hash}'; only 'sha256' is currently supported.`);
				return_error.code = 'ERR_INVALID_ARG_VALUE';
				throw return_error;
			}
			if( options.formatOptions.format !== 'base16' && options.formatOptions.format !== 'base64' ){
				return_error = new TypeError(`Unsupported hash format: '${options.formatOptions.format}'; must be 'base16' or 'base64'.`);
				return_error.code = 'ERR_INVALID_ARG_VALUE';
				throw return_error;
			}
			// Function
			_return = getSHA256FromFilePath( this.absolutePath, { ...options.hashOptions, logFunction: options.logFunction } ).then(
				( hash_buffer ) => {
					if( options.formatOptions.format === 'base64' ){
						return getBase64FromBuffer( hash_buffer, options.formatOptions );
					}
					return getBase16FromBuffer( hash_buffer, options.formatOptions );
				},
				( error ) => {
					return_error = new Error( `For ${this.name ?? this.absolutePath}: getSHA256FromFilePath rejected with error: ${error}`, { cause: error } );
					throw return_error;
				}
			);
			_return = _return.then(
				( hash_string ) => {
					this[options.hashOptions.hash] = hash_string;
					return hash_string;
				},
				null
			);
		} else{ // noop
			_return = Promise.resolve( null );
		} // noop
	} else{ // validationFunction
		_return = Promise.resolve( null );
	} // validationFunction
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // hashThis
/**
### processAsyncThis
> Asynchronously processes the item bound to this function and, when `recursive` is `true`, its descendants: each entry is stat'd, regular files are optionally hashed, and directories are read to create and process child items. Meant to be used via `TreeItem.prototype.processAsync`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: null\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |
| recursive | boolean | false | Whether to descend into child directories. |
| stat | boolean | true | Whether to stat each item; must be `true` for recursion to work because an un-stat'd item's `unixType` is unknown. |
| statOptions | object | null | Options passed to [TreeItem.prototype.stat](#treeitemprototypestat) for each item. |
| hash | boolean | false | Whether to hash regular files via [TreeItem.prototype.hash](#treeitemprototypehash). |
| hashOptions | object | null | Options passed to [TreeItem.prototype.hash](#treeitemprototypehash). |
| formatOptions | object | null | Options passed to [TreeItem.prototype.hash](#treeitemprototypehash). |
| excludeRegExpArray | Array | [] | An array of `RegExp` objects; entries whose name or root-relative path match any of them are omitted and not descended into. |
| readdirOptions | object | null | Options passed to [getDirentArrayFromDirectoryPath](#getdirentarrayfromdirectorypath) for each directory. |
| maxDepth | number | Infinity | The maximum depth to descend into child directories; must be `>= 0`. |
| depth | number | 0 | The depth of the item itself within the tree; incremented automatically for each generation of children. |
| rootPath | string | The item's own `absolutePath` (dynamic) | The absolute path of the root of the tree, against which `relative_path` values used for exclusion testing are calculated. |

#### Returns
| type | description |
| --- | --- |
| Promise<object> | A promise which resolves to the item itself once it and its processed descendants have been handled. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |
| 'ERR_INVALID_ARG_VALUE' | TypeError | Thrown if a given argument has the right type but an unusable value (e.g. a non-`RegExp` in `excludeRegExpArray`). |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Fixed option derivation and deferred `unixType` checks until after statting; added exclusion, depth control, and resolving to the item. |
*/
function processAsyncThis( input_options = null ){
	const FUNCTION_NAME = 'processAsyncThis';
	const DEFAULT_OPTIONS = {
		recursive: false, // Whether to descend into child directories.
		stat: true, // Whether to stat each item.
		statOptions: null, // Options passed to `stat` for each item.
		hash: false, // Whether to hash regular files.
		hashOptions: null, // Options passed to `hash`.
		formatOptions: null, // Options passed to `hash`.
		excludeRegExpArray: [], // An array of `RegExp` objects used to omit entries by name or root-relative path.
		readdirOptions: null, // Options passed to `getDirentArrayFromDirectoryPath`.
		maxDepth: Number.POSITIVE_INFINITY, // The maximum depth to descend into child directories.
		depth: 0, // The depth of the item itself within the tree.
		rootPath: null // The absolute path of the root of the tree; dynamically defaults to the item's own absolute path.
	};// Variables
	var _return = null;
	var return_error = null;
	var options = {};
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${this?.absolutePath}`});
	// Options
	options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS, ( pre_dynamic ) => {
		var post_dynamic = {};
		post_dynamic.rootPath = isDefined( pre_dynamic.rootPath ) === true ? pre_dynamic.rootPath : this.absolutePath;
		return post_dynamic;
	} );
	// Parametre checks
	if( Array.isArray( options.excludeRegExpArray ) !== true ){
		return_error = new TypeError('Option "excludeRegExpArray" is not of type Array.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	for( const regexp of options.excludeRegExpArray ){
		if( !( regexp instanceof RegExp ) ){
			return_error = new TypeError(`Option "excludeRegExpArray" contains a non-RegExp value: ${regexp}`);
			return_error.code = 'ERR_INVALID_ARG_VALUE';
			throw return_error;
		}
	}
	if( typeof( options.maxDepth ) !== 'number' || Number.isNaN( options.maxDepth ) || options.maxDepth < 0 ){
		return_error = new TypeError('Option "maxDepth" is not a number greater than or equal to zero.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( options.noop === true ){
		return Promise.resolve( this );
	}
	// Function
	_return = Promise.resolve( this );
	if( options.stat === true ){
		_return = _return.then( ( item ) => item.stat( options.statOptions ), null );
	}
	_return = _return.then(
		( item ) => {
			if( item.unixType === 'file' && options.hash === true ){
				return item.hash( { hashOptions: options.hashOptions, formatOptions: options.formatOptions } ).then( () => item );
			} else if( item.unixType === 'directory' && options.recursive === true && options.depth < options.maxDepth ){
				return getDirentArrayFromDirectoryPath( item.absolutePath, options.readdirOptions ).then(
					( dirent_array ) => {
						var child_promises = [];
						for( const dirent of dirent_array ){
							var child_path = PathNS.join( item.absolutePath, dirent.name );
							var relative_path = PathNS.relative( options.rootPath, child_path );
							if( isExcludedFromPath( dirent.name, relative_path, options.excludeRegExpArray ) === true ){
								continue;
							}
							var child_index = item.addChild( { direntObject: dirent } );
							child_promises.push( item.children[child_index].processAsync( { ...options, depth: options.depth + 1 } ) );
						}
						return Promise.all( child_promises ).then( () => item );
					},
					null
				);
			}
			return Promise.resolve( item );
		},
		null
	);
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // processAsyncThis
/**
### aggregateThis
> Computes dirstat-like aggregate statistics for the tree rooted at the item bound to this function, in two passes: a bottom-up pass assigning `totalSize` (the item's own apparent size plus the total of everything beneath it), `fileCount`, `directoryCount`, and `otherCount` (all inclusive of the item itself) to every node; then a top-down pass assigning `percentageOfParent` (the percentage of the parent's `totalSize` that the node's `totalSize` represents; the root gets `100`) and, optionally, sorting every directory's `children` largest-`totalSize`-first. Meant to be used via `TreeItem.prototype.aggregate`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: null\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |
| sortBySize | boolean | false | Whether to sort the `children` of every directory by `totalSize`, largest first; the sort is stable so equal-sized siblings keep their original order. |

#### Returns
| type | description |
| --- | --- |
| object | The item itself, for chaining. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Introduced. |
*/
function aggregateThis( input_options = null ){
	const FUNCTION_NAME = 'aggregateThis';
	const DEFAULT_OPTIONS = {
		sortBySize: false // Whether to sort every directory's children by `totalSize`, largest first.
	};// Variables
	var options = {};
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${this?.absolutePath}`});
	// Options
	options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS );
	// Function
	const accumulate_subtree = ( node ) => {
		var total_size = node.size ?? 0;
		var file_count = 0;
		var directory_count = 0;
		var other_count = 0;
		if( node.unixType === 'file' ) file_count = 1;
		else if( node.unixType === 'directory' ) directory_count = 1;
		else if( isDefined( node.unixType ) === true ) other_count = 1;
		for( const child of node.children ){
			var child_totals = accumulate_subtree( child );
			total_size = addSizes( total_size, child_totals.totalSize );
			file_count += child_totals.fileCount;
			directory_count += child_totals.directoryCount;
			other_count += child_totals.otherCount;
		}
		node.totalSize = total_size;
		node.fileCount = file_count;
		node.directoryCount = directory_count;
		node.otherCount = other_count;
		return { totalSize: total_size, fileCount: file_count, directoryCount: directory_count, otherCount: other_count };
	};
	const distribute = ( node, parent_total_size ) => {
		if( options.sortBySize === true ){
			node.children.sort( ( a, b ) => Number( b.totalSize ) - Number( a.totalSize ) );
		}
		if( parent_total_size == null || Number( parent_total_size ) === 0 ){
			node.percentageOfParent = 100;
		} else{
			node.percentageOfParent = ( Number( node.totalSize ) / Number( parent_total_size ) ) * 100;
		}
		for( const child of node.children ){
			distribute( child, node.totalSize );
		}
	};
	accumulate_subtree( this );
	distribute( this, null );
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${this?.absolutePath}`});
	return this;
}
/**
### serialiseThis
> Returns a plain-object representation of the tree rooted at the item bound to this function, suitable for `JSON.stringify`ing: `size` and `totalSize` are converted to strings if they are `BigInt`s and the `url` is converted to its href string. Meant to be used via `TreeItem.prototype.serialise`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: null\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |
| recursive | boolean | true | Whether to include the serialised `children` of the item. |

#### Returns
| type | description |
| --- | --- |
| object | A plain object with `name`, `relativePath`, `absolutePath`, `url`, `unixType`, `size`, `children`, and, when present, `sha256`, `totalSize`, `fileCount`, `directoryCount`, `otherCount`, and `percentageOfParent` properties. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Rewrote; now returns a JSON-safe object. |
*/
function serialiseThis( input_options = null ){
	const FUNCTION_NAME = 'serialiseThis';
	const DEFAULT_OPTIONS = {
		recursive: true // Whether to include the serialised `children` of the item.
	};// Variables
	var options = {};
	var serialise_value = ( value ) => ( typeof( value ) === 'bigint' ? value.toString() : value );
	// Options
	options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS );
	// Function
	var output_object = {
		name: this.name,
		relativePath: this.relativePath,
		absolutePath: this.absolutePath,
		url: String( this.url ),
		unixType: this.unixType ?? null,
		size: serialise_value( this.size )
	};
	if( isDefined( this.sha256 ) === true ){
		output_object.sha256 = this.sha256;
	}
	if( isDefined( this.totalSize ) === true ){
		output_object.totalSize = serialise_value( this.totalSize );
		output_object.fileCount = this.fileCount;
		output_object.directoryCount = this.directoryCount;
		output_object.otherCount = this.otherCount;
		output_object.percentageOfParent = this.percentageOfParent;
	}
	if( options.recursive === true ){
		output_object.children = this.children.map( ( child ) => child.serialise( { recursive: true } ) );
	} else{
		output_object.children = [];
	}
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned object with ${output_object.children.length} children.`});
	return output_object;
}
/**
### getNameFromPath
> Returns the [basename](https://nodejs.org/api/path.html#pathbasenamepath) of the given path.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_path | string | The path to derive the name of. \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| string | The last segment of the path; `'.'` if `input_path` is `null` or `undefined`. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
function getNameFromPath( input_path = null ){
	var _return = null;
	var return_error = null;
	var path_string = input_path ?? '.';
	var normalised_path = '';
	try{
		normalised_path = PathNS.normalize( path_string );
	} catch(error) /* c8 ignore start */{
		return_error = new Error(`PathNS.normalize( '${path_string}' ) threw an error: ${error}`, { cause: error });
		throw return_error;
	} /* c8 ignore stop */
	try{
		_return = PathNS.basename( normalised_path );
	} catch(error) /* c8 ignore start */{
		return_error = new Error(`PathNS.basename( '${normalised_path}' ) threw an error: ${error}`, { cause: error });
		throw return_error;
	} /* c8 ignore stop */
	return _return;
} // getNameFromPath
/**
### getDirectoryFromPath
> Returns the [dirname](https://nodejs.org/api/path.html#pathdirnamepath) of the given path.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_path | string | The path to derive the directory of. \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| string | The directory portion of the path; `'..'` if `input_path` is `null` or `undefined`. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
function getDirectoryFromPath( input_path = null ){
	var _return = null;
	var return_error = null;
	var path_string = input_path ?? '..';
	var normalised_path = '';
	try{
		normalised_path = PathNS.normalize( path_string );
	} catch(error) /* c8 ignore start */{
		return_error = new Error(`PathNS.normalize( '${path_string}' ) threw an error: ${error}`, { cause: error });
		throw return_error;
	} /* c8 ignore stop */
	try{
		_return = PathNS.dirname( normalised_path );
	} catch(error) /* c8 ignore start */{
		return_error = new Error(`PathNS.dirname( '${normalised_path}' ) threw an error: ${error}`, { cause: error });
		throw return_error;
	} /* c8 ignore stop */
	return _return;
} // getDirectoryFromPath
/**
### TreeItem
> Smart constructor for a node of a filesystem tree: pairs a name and path with lazily-derived [`file://` URL](https://nodejs.org/api/url.html#urlpathtofileurlpath), `unixType`, [`stat`](https://nodejs.org/api/fs.html#class-stats) object, and apparent `size` properties, plus an array of child `TreeItem`s. Can also be called without `new`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: {}\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |
| name | string | Derived from `direntObject` or `path` (dynamic) | The name of the entry, e.g. `'node_modules'`. |
| path | string | null | The path of the entry; used to derive `name` and `relativePath` when they aren't specified. |
| relativePath | string | dynamic | The path of the entry, either absolute or relative to the process's working directory; defaults to `parentItem`'s `relativePath` joined with `name`, then to `''` (which resolves to the working directory). |
| absolutePath | string | [PathNS.resolve](https://nodejs.org/api/path.html#pathresolvepaths)(`relativePath`) (dynamic) | The absolute path of the entry. |
| url | [URL](https://nodejs.org/api/url.html#class-url) | [URLNS.pathToFileURL](https://nodejs.org/api/url.html#urlpathtofileurlpath)(`absolutePath`) (dynamic) | The `file://` URL of the entry. |
| parentItem | object | null | The `TreeItem` this entry is a child of. |
| direntObject | object | null | A [`Dirent`](https://nodejs.org/api/fs.html#class-dirent) object; sets `name`, `relativePath`, and `unixType` from it. |
| statObject | object | null | A [`stat`](https://nodejs.org/api/fs.html#class-stats) object; sets `unixType` from its `mode`. |
| unixType | string | null | The kind of filesystem entry, e.g. `'file'`; see [getUnixTypeFromStatObject](#getunixtypefromstatobject). |
| size | number\|BigInt | `statObject.size` (dynamic) | The apparent size of the entry in bytes. |
| children | Array | [] | The child `TreeItem`s of this entry. |

#### Properties
> The following instance methods are also defined on every `TreeItem`:
- [`createChildItem`](#treeitemprototypecreatechilditem)
- [`addChild`](#treeitemprototypeaddchild)
- [`stat`](#treeitemprototypestat)
- [`hash`](#treeitemprototypehash)
- [`processAsync`](#treeitemprototypeprocessasync)
- [`aggregate`](#treeitemprototypeaggregate)
- [`serialise`](#treeitemprototypeserialise)

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Rewrote: fixed the duplicated/broken property definitions, added `size` and the `aggregate`/`serialise` methods. |
*/
function TreeItem( input_options ){
	if( !new.target ){
		return new TreeItem( input_options );
	}
	input_options = input_options ?? {};
	Object.defineProperties( this, {
		_cache: {
			value: new TimedCacheMap(),
			writable: true
		},
		name: {
			value: input_options.name ?? null,
			writable: true,
			enumerable: true
		},
		parentItem: {
			value: input_options.parentItem ?? null,
			writable: true
		},
		relativePath: {
			enumerable: true,
			get(){
				return this._cache.get( 'relativePath' );
			},
			set( value ){
				return this._cache.set( 'relativePath', value );
			}
		},
		absolutePath: {
			enumerable: true,
			get(){
				var _return = this._cache.get( 'absolutePath' );
				if( isDefined( _return ) === false ){
					_return = PathNS.resolve( this.relativePath ?? '' );
				}
				return _return;
			},
			set( value ){
				var _return = this._cache.set( 'absolutePath', value );
				this._cache.set( 'url', undefined ); // Invalidate the cached `url`.
				return _return;
			}
		},
		url: {
			enumerable: true,
			get(){
				var _return = this._cache.get( 'url' );
				if( isDefined( _return ) === false ){
					_return = URLNS.pathToFileURL( this.absolutePath );
				}
				return _return;
			},
			set( value ){
				return this._cache.set( 'url', value );
			}
		},
		unixType: {
			enumerable: true,
			get(){
				return this._cache.get( 'unixType' );
			},
			set( value ){
				return this._cache.set( 'unixType', value );
			}
		},
		statObject: {
			enumerable: true,
			get(){
				return this._cache.get( 'statObject' );
			},
			set( value ){
				var _return = this._cache.set( 'statObject', value );
				if( isDefined( value ) === true ){
					this.unixType = getUnixTypeFromStatObject( value );
				}
				return _return;
			}
		},
		direntObject: {
			enumerable: true,
			get(){
				return this._cache.get( 'direntObject' );
			},
			set( value ){
				this._cache.set( 'direntObject', value );
				this.name = value.name;
				this.relativePath = getPathFromDirentObject( value );
				this.unixType = getUnixTypeFromDirentObject( value );
			}
		},
		size: {
			enumerable: true,
			get(){
				var _return = this._cache.get( 'size' );
				if( isDefined( _return ) === false ){
					_return = this.statObject?.size ?? null;
				}
				return _return;
			},
			set( value ){
				return this._cache.set( 'size', value );
			}
		},
		children: {
			value: input_options.children ?? [],
			writable: true,
			configurable: true,
			enumerable: true
		},
		createChildItem: {
			value: createChildThis.bind( this )
		},
		addChild: {
			value: ( child_options = null ) => {
				var new_child = this.createChildItem( child_options );
				this.children.push( new_child );
				return this.children.length - 1;
			}
		},
		stat: {
			value: statThis.bind( this )
		},
		hash: {
			value: hashThis.bind( this )
		},
		processAsync: {
			value: processAsyncThis.bind( this )
		},
		aggregate: {
			value: aggregateThis.bind( this )
		},
		serialise: {
			value: serialiseThis.bind( this )
		}
	} );
	// Parametre checks
	if( isDefined( input_options.direntObject ) === true && typeof( input_options.direntObject ) !== 'object' ){
		var return_error = new TypeError('Option "direntObject" is not of type object.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	// Function
	if( isDefined( input_options.direntObject ) === true ){
		this.direntObject = input_options.direntObject; // Sets `name`, `relativePath` and `unixType` from the dirent.
	}
	if( this.name === null ){
		this.name = isDefined( input_options.path ) === true ? getNameFromPath( input_options.path ) : null;
	}
	if( isDefined( input_options.relativePath ) === true && input_options.relativePath !== '' ){
		this.relativePath = input_options.relativePath;
	} else if( isDefined( input_options.path ) === true && input_options.path !== '' ){
		this.relativePath = input_options.path;
	} else if( isDefined( this.parentItem ) === true ){
		this.relativePath = PathNS.join( this.parentItem.relativePath ?? '', this.name ?? '' );
	}
	if( isDefined( this.relativePath ) === false ){
		this.relativePath = '';
	}
	if( isDefined( input_options.absolutePath ) === true ) this.absolutePath = input_options.absolutePath;
	if( isDefined( input_options.url ) === true ) this.url = input_options.url;
	if( isDefined( input_options.statObject ) === true ) this.statObject = input_options.statObject;
	if( isDefined( input_options.unixType ) === true ) this.unixType = input_options.unixType;
	if( isDefined( input_options.size ) === true ) this.size = input_options.size;
	// Return
	return this;
}
/**
### TreeItem.prototype.createChildItem
> Creates a new [TreeItem](#treeitem) with the given options and this item as its parent, and returns it.

#### Parametres
| name | type | description |
| --- | --- | --- |
| child_options | object | Run-time options for the new child, as accepted by [TreeItem](#treeitem). \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| object | The new child `TreeItem`. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
/**
### TreeItem.prototype.addChild
> Creates a new child [TreeItem](#treeitem) from the given options, appends it to this item's `children`, and returns its index.

#### Parametres
| name | type | description |
| --- | --- | --- |
| child_options | object | Run-time options for the new child, as accepted by [TreeItem](#treeitem). \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| number | The index of the newly added child within `children`. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Now returns the index of the new child rather than the new length of `children`. |
*/
/**
### TreeItem.prototype.stat
> [`stat`s](#statoptions) the path of this item, storing the result in the item's `statObject` (from which `unixType` and `size` are derived).

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Options passed to [statOptions](#statoptions). \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| Promise<object> | A promise which resolves to the item itself. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
/**
### TreeItem.prototype.hash
> Computes the [SHA2-256](https://en.wikipedia.org/wiki/SHA-2) hash digest of the file at the path of this item, stores it in the item's `sha256` property, and resolves to the formatted hash string.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options; see [hashThis](#hashthis). \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| Promise<string> | A promise which resolves to the formatted hash string. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_VALUE' | TypeError | Thrown if a given option has the right type but an unusable value. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
/**
### TreeItem.prototype.processAsync
> Asynchronously processes this item and, when `recursive` is `true`, its descendants: statting, optionally hashing, and creating child items. See [processAsyncThis](#processasyncthis) for the full list of options.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options; see [processAsyncThis](#processasyncthis). \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| Promise<object> | A promise which resolves to the item itself. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
/**
### TreeItem.prototype.aggregate
> Computes dirstat-like aggregate statistics for the tree rooted at this item; see [aggregateThis](#aggregatethis).

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options; see [aggregateThis](#aggregatethis). \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| object | The item itself, for chaining. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Introduced. |
*/
/**
### TreeItem.prototype.serialise
> Returns a plain-object representation of the tree rooted at this item; see [serialiseThis](#serialisethis).

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options; see [serialiseThis](#serialisethis). \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| object | A plain object representation of the tree. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Introduced. */
/**
### TreeItem.createFromDirectory
> Asynchronously processes the directory at the given path into a full [TreeItem](#treeitem) tree \(see [TreeItem.prototype.processAsync](#treeitemprototypeprocessasync) with `recursive: true`\) and resolves to the root item.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_directory | string | The path of the directory to process; the process's working directory is used when `null`. \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| Promise<object> | A promise which resolves to the root `TreeItem` of the processed tree. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Now resolves to the processed root `TreeItem`. |
*/
TreeItem.createFromDirectory = function( input_directory = null ){
	var _return = null;
	var item = new TreeItem( { path: input_directory } );
	_return = item.processAsync( { recursive: true } );
	return _return;
}
/**
### TreeRoot
> Smart constructor for the root node of a filesystem tree; a minimal wrapper pairing a `name` with an empty `children` array. Can also be called without `new`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: null\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |
| name | string | '[root]' | The name of the root node. |
| children | Array | [] | The children of the root node. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Added documentation. |
*/
function TreeRoot( input_options ){
	if( !new.target ){
		return new TreeRoot( input_options );
	}
	Object.defineProperties( this, {
		name: {
			value: input_options?.name ?? '[root]',
			enumerable: true,
			writable: true
		},
		children: {
			value: input_options?.children ?? [],
			enumerable: true,
			writable: true
		}
	} );
	return this;
}
/**
### getPathFromRoot
> Creates and returns a path string, relative to the the filesystem's root, from provided path fragments.

#### Parametres
| name | type | description |
| --- | --- | --- |
| ...segments | string[] | The segments to combine ala [Node's PathNS.join](https://nodejs.org/api/path.html#pathjoinpaths).  |

#### Returns
| type | description |
| --- | --- |
| string | The root-relative path string made by joining the segments. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.0.1 | WIP |
*/
function getPathFromRoot( ...segments ){
	const FUNCTION_NAME = 'getPathFromRoot';
	// Variables
	//var arguments_array = Array.from(arguments);
	var _return = null;
	//var return_error = null;
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${segments.join(',')}`});
	// Parametre checks
	/*if( typeof(...segments) !== 'string[]' ){
		return_error = new TypeError('Param "...segments" is not of type string[].');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}*/
	_return = PathNS.join( '/', ...segments );

	// Function
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // getPathFromRoot
/**
### getPathFromCWD
> Creates and returns a path string, relative to the process's current working directory, from provided path fragments.

#### Parametres
| name | type | description |
| --- | --- | --- |
| ...segments | string[] | The segments to combine ala [Node's PathNS.join](https://nodejs.org/api/path.html#pathjoinpaths).  |

#### Returns
| type | description |
| --- | --- |
| string | The path string made by joining the segments. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.0.1 | WIP |
*/
function getPathFromCWD( ...segments ){
	const FUNCTION_NAME = 'getPathFromCWD';
	// Variables
	//var arguments_array = Array.from(arguments);
	var _return = null;
	//var return_error = null;
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${segments.join(',')}`});
	// Parametre checks
	/*if( typeof(...segments) !== 'string[]' ){
		return_error = new TypeError('Param "...segments" is not of type string[].');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}*/
	_return = PathNS.join( process.cwd(), ...segments );

	// Function
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // getPathFromCWD
/**
### getPathFromHome
> Creates and returns a path string, relative to the user's home directory, from provided path fragments.

#### Parametres
| name | type | description |
| --- | --- | --- |
| ...segments | string[] | The segments to combine ala [Node's PathNS.join](https://nodejs.org/api/path.html#pathjoinpaths).  |

#### Returns
| type | description |
| --- | --- |
| string | The home-relative path string made by joining the segments. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.0.1 | WIP |
*/
function getPathFromHome( ...segments ){
	const FUNCTION_NAME = 'getPathFromHome';
	// Variables
	//var arguments_array = Array.from(arguments);
	var _return = null;
	//var return_error = null;
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${segments.join(',')}`});
	// Parametre checks
	/*if( typeof(...segments) !== 'string[]' ){
		return_error = new TypeError('Param "...segments" is not of type string[].');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}*/
	_return = PathNS.join( OSNS.homedir(), ...segments );

	// Function
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // getPathFromHome

/**
### addUnixType
> Adds a `unixType` property to the given stat object, describing the kind of filesystem entry it represents, by [resolving the type bitflags in its `mode`](https://nodejs.org/api/fs.html#file-type-constants), and returns it. Works with both number- and `BigInt`-valued stat objects.

#### Parametres
| name | type | description |
| --- | --- | --- |
| stat_object | object | The stat object to augment. |

#### Returns
| type | description |
| --- | --- |
| object | The same stat object, with a `unixType` property added. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Fixed the `FSNS.constants` typo and added `BigInt` handling. |
*/
function addUnixType( stat_object ){
	var _return = stat_object;
	var mode_number = Number( stat_object?.mode ?? Number.NaN );
	if( Number.isNaN( mode_number ) === true ){
		_return.unixType = 'unknown';
		return _return;
	}
	switch( ( mode_number & FSNS.constants.S_IFMT ) ){
		case FSNS.constants.S_IFIFO: _return.unixType = 'fifo'; break;
		case FSNS.constants.S_IFCHR: _return.unixType = 'character-device'; break;
		case FSNS.constants.S_IFDIR: _return.unixType = 'directory'; break;
		case FSNS.constants.S_IFBLK: _return.unixType = 'block-device'; break;
		case FSNS.constants.S_IFREG: _return.unixType = 'file'; break;
		case FSNS.constants.S_IFLNK: _return.unixType = 'symbolic-link'; break;
		case FSNS.constants.S_IFSOCK: _return.unixType = 'socket'; break;
		default: _return.unixType = 'unknown'; break;
	}
	return _return;
}

/**
### getFormattedStat
> Returns the reformatted stat object from the given stat object.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: {}\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |
| statObject | object | {} | The stat object to reformat. |
| propertyNames | object | { dev: 'deviceID', ino: 'inode', mode: true, nlink: 'numberOfLinks', uid: 'userID', gid: 'groupID', rdev: 'representsDevice', size: 'fileSize', blksize: 'blockSize', blocks: true, atime: 'accessTime', ctime: 'changeTime', mtime: 'modificationTime', birthtime: 'birthTime' } | Maps source property names to destination property names; `false` omits the property, `true` or an unrecognised value keeps the original name. |
| unixType | boolean | `true` | Adds an additional `unixType` property to the stat object based on the stat objects `mode` bitflag. |

#### Returns
| type | description |
| --- | --- |
| object | The newly formatted stat object. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Fixed the undefined `arguments_array` logging bug. |
| 0.0.1 | WIP |
*/
function getFormattedStat( input_options = {} ){
	const FUNCTION_NAME = 'getFormattedStat';
	const DEFAULT_OPTIONS = {
		noop: false, // Skip primary functionality.
		noDefaults: false, // Don't apply static default options.
		noDynamic: false, // Don't apply dynamic default options.
		statObject: {}, // The stat object to reformat,
		propertyNames: { dev: 'deviceID', ino: 'inode', mode: true, nlink: 'numberOfLinks', uid: 'userID', gid: 'groupID', rdev: 'representsDevice', size: 'fileSize', blksize: 'blockSize', blocks: true, atime: 'accessTime', ctime: 'changeTime', mtime: 'modificationTime', birthtime: 'birthTime' }, // Options for customising the format. See below.
		unixType: true
	};//Variables
	var _return = null;
	var return_error = null;
	var arguments_array = Array.from(arguments);
	var options = {};
	var output_stat = {};
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${arguments_array}`});
	//Parametre checks
	if( typeof(input_options) !== 'object' ){
		return_error = new TypeError('Param "input_options" is not of type object.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}

	// Options
	options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS );
	if( options.noop !== true ){
		// Function
		var property_names_condition = ( options.propertyNames != null && typeof(options.propertyNames) === 'object' );
		var unix_type_condition = ( options.unixType === true );
		if( property_names_condition || unix_type_condition ){
			if( property_names_condition ){
				for( const key of Object.keys( options.statObject ) ){
					if( options.propertyNames[key] === false ){
						continue;
					} else{
						if( typeof( options.propertyNames[key] ) === 'string' ){
							output_stat[options.propertyNames[key]] = options.statObject[key];
						} else{
							output_stat[key] = options.statObject[key];
						}
					}
				}
			} else{
				output_stat = options.statObject;
			}
			if( unix_type_condition ){
				output_stat = addUnixType( output_stat );
			}
			_return = output_stat;
		} else{
			_return = options.statObject;
		}
	} // noop
	//Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // getFormattedStat

/**
### statPath
> [`stat`s](https://nodejs.org/api/fs.html#fspromisesstatpath-options) the given path, optionally [respecting symlinks](https://nodejs.org/api/fs.html#fspromiseslstatpath-options), and returning numeric values as [`BigInt`s](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt).

#### Parametres
| name | type | description |
| --- | --- | --- |
| path | string | The filepath to stat.  |
| followSymlinks | boolean | Whether to follow symlink to the file they point to or stat the symlink itself. \[default: true\] |
| bigint | boolean | Whether numeric values in the returned stat object should be `BigInt`s. \[default: false\] |

#### Returns
| type | description |
| --- | --- |
| object | The stat object. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.0.1 | WIP |
*/
function statPath( path, followSymlinks = true, bigint = false ){
	// Constants
	const FUNCTION_NAME = 'statPath';
	// Variables
	var _return = Promise.resolve(null);
	var return_error = null;
	// Parametre checks
	if( typeof(path) !== 'string' ){
		return_error = new TypeError('Param "path" is not of type string.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof(followSymlinks) !== 'boolean' ){
		return_error = new TypeError('Param "followSymlinks" is not of type boolean.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof(bigint) !== 'boolean' ){
		return_error = new TypeError('Param "bigint" is not of type boolean.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}

	// Function
	if( followSymlinks !== true ){
		_return = FSNS.lstat( path, { bigint: bigint } ).then(
			null,
			( error ) => {
				return_error = new Error( `For path "${path}": FSNS.lstat rejected with an error: ${error}`, { cause: error } );
				throw return_error;
			}
		);
	} else{
		_return = FSNS.stat( path, { bigint: bigint } ).then(
			null,
			( error ) => {
				return_error = new Error( `For path "${path}": FSNS.stat rejected with an error: ${error}`, { cause: error } );
				throw return_error;
			}
		);
	}
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // statPath

/**
### statOptions
> Performs a given `stat` call with options possiibly modifying the output.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: {}\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |
| path | string | '' | The path to stat. |
| followSymbolicLinks | boolean | false | `true` to follow symlinks and [stat the file they point to](https://nodejs.org/api/fs.html#fspromisesstatpath-options), or `false` to [stat the symlink itself](https://nodejs.org/api/fs.html#fspromiseslstatpath-options). |
| bigint | boolean | false | Whether to return values as [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)s rather than regular numbers. |
| unixType | boolean | true | Whether to add a `unixType` property by [resolving the bitflags in the file mode bytes](https://nodejs.org/api/fs.html#file-type-constants). |
| recursive | boolean | false | \[Reserved\] Whether to recursively stat any subdirectories and their children under path. |
| sha256 | boolean | false | \[Reserved\] Whether to add a `sha256` property to the output containing the SHA2 256 hash digest as a hexadecimal string; use [TreeItem.prototype.hash](#treeitemprototypehash) or [dirstat](#dirstat) with `hash: true` instead. |
| verbosePropertyNames | boolean | false | Whether to replace the normal technical stat object property names with more descriptive ones via [getFormattedStat](#getformattedstat). |

#### Returns
| type | description |
| --- | --- |
| object | The modified stat object. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Implemented `unixType`, fixed `verbosePropertyNames`, marked `recursive` and `sha256` as reserved. |
| 0.0.1 | WIP |
*/
function statOptions( input_options = {} ){

	// Constants
	const FUNCTION_NAME = 'statOptions';
	const DEFAULT_OPTIONS = {
		path: '', // The path to stat.
		followSymbolicLinks: false, // `true` to follow symlinks and stat the file they point to, `false` to stat the symlink itself.
		bigint: false, // Whether to return values as [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)s rather than regular numbers.
		unixType: true, // Whether to add a `unixType` property by [resolving the bitflags in the file mode bytes](https://nodejs.org/api/fs.html#file-type-constants).
		recursive: false, // [Reserved]
		sha256: false, // [Reserved]
		verbosePropertyNames: false, // Whether to replace the normal technical stat object property names with more descriptive ones.
	};// Variables
	var _return = null;
	var return_error = null;
	// Parametre checks
	if( typeof(input_options) !== 'object' ){
		return_error = new TypeError('Param "input_options" is not of type object.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}

	// Options
	var options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS );
	if( options.validationFunction( options ) === true ){
		if( options.noop !== true ){
			// Function
			_return = statPath( options.path, options.followSymbolicLinks, options.bigint ).then(
				( stat_object ) => {
					if( options.unixType === true ){
						stat_object.unixType = getUnixTypeFromStatObject( stat_object );
					}
					if( options.verbosePropertyNames === true ){
						return getFormattedStat( { statObject: stat_object, unixType: false } );
					} else{
						return stat_object;
					}
				},
				( error ) => {
					return_error = new Error( `statPath rejected with error: ${error}`, { cause: error } );
					throw return_error;
				}
			);
		} // noop
	} // validation_function
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // statOptions

/**
### dirstat
> Asynchronously processes the file or directory at the given path into a [dirstat](https://github.com/cdown/dirstat)-like tree of filesystem statistics: every entry is [stat](#statoptions)'d, directories are read recursively, regular files are optionally [hashed](#treeitemprototypehash), and every node is given dirstat-like aggregates via [TreeItem.prototype.aggregate](#treeitemprototypeaggregate) \(`totalSize`, `fileCount`, `directoryCount`, `otherCount`, and `percentageOfParent`\). The result is a [TreeItem](#treeitem) tree rooted at the given path.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: {}\\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |
| path | string | `process.cwd()` (dynamic) | The path of the file or directory to process. |
| normalisePath | boolean | true | Whether to [normalise](https://nodejs.org/api/path.html#pathnormalizepath) the path before processing it. |
| recursive | boolean | true | Whether to descend into child directories; when `false`, only the entry at `path` itself is processed (equivalent to `maxDepth: 0`). |
| maxDepth | number | Infinity | The maximum depth to descend into child directories; entries at the maximum depth are listed but not descended into. Must be `>= 0`. |
| excludeRegExpArray | Array | [] | An array of `RegExp` objects; entries whose name or path relative to `path` match any of them are omitted from the tree and not descended into. |
| statOptions | object | { followSymbolicLinks: true, bigint: false } | Options passed to [statOptions](#statoptions) for each entry; use `bigint: true` to get `BigInt` sizes. |
| hash | boolean | false | Whether to compute the [SHA2-256](https://en.wikipedia.org/wiki/SHA-2) hash digest of every regular file, stored as a Base16 string in each node's `sha256` property. |
| hashOptions | object | null | Options passed to [TreeItem.prototype.hash](#treeitemprototypehash). |
| formatOptions | object | null | Options passed to [TreeItem.prototype.hash](#treeitemprototypehash). |
| readdirOptions | object | null | Options passed to [getDirentArrayFromDirectoryPath](#getdirentarrayfromdirectorypath) for each directory; only `encoding` is currently meaningful. |
| sortBySize | boolean | false | Whether to sort the `children` of every directory by `totalSize`, largest first, once processing is complete. |

#### Returns
| type | description |
| --- | --- |
| Promise<object> | A promise which resolves to the root [TreeItem](#treeitem) of the processed tree. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |
| 'ERR_INVALID_ARG_VALUE' | TypeError | Thrown if a given argument has the right type but an unusable value, e.g. a non-`RegExp` in `excludeRegExpArray`. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Rewrote as a complete filesystem tree processor. |
| 0.0.1 | WIP |
*/
function dirstat( input_options = null ){
	const FUNCTION_NAME = 'dirstat';
	const DEFAULT_OPTIONS = {
		path: '', // The path to dirstat; dynamically defaults to `process.cwd()`.
		normalisePath: true, // Whether to normalise the path before processing it.
		recursive: true, // Whether to descend into child directories.
		maxDepth: Number.POSITIVE_INFINITY, // The maximum depth to descend into child directories.
		excludeRegExpArray: [], // An array of `RegExp` objects used to omit entries by name or path relative to `path`.
		statOptions: { followSymbolicLinks: true, bigint: false }, // Options passed to `statOptions` for each entry.
		hash: false, // Whether to hash every regular file.
		hashOptions: null, // Options passed to `hashThis`.
		formatOptions: null, // Options passed to `hashThis`.
		readdirOptions: null, // Options passed to `getDirentArrayFromDirectoryPath`.
		sortBySize: false // Whether to sort every directory's children by `totalSize`, largest first.
	};// Variables
	var _return = null;
	var return_error = null;
	var options = {};
	var target_path = '';
	var root_item = null;
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${typeof(input_options)}`});
	// Parametre checks
	if( typeof(input_options) !== 'object' ){
		return_error = new TypeError('Param "input_options" is not of type object.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}

	// Options
	options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS, ( pre_dynamic ) => {
		var post_dynamic = {};
		post_dynamic.path = isDefined( pre_dynamic.path ) === true && pre_dynamic.path !== '' ? pre_dynamic.path : process.cwd();
		return post_dynamic;
	} );
	if( typeof( options.path ) !== 'string' ){
		return_error = new TypeError('Option "path" is not of type string.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof( options.normalisePath ) !== 'boolean' ){
		return_error = new TypeError('Option "normalisePath" is not of type boolean.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof( options.recursive ) !== 'boolean' ){
		return_error = new TypeError('Option "recursive" is not of type boolean.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof( options.maxDepth ) !== 'number' || Number.isNaN( options.maxDepth ) || options.maxDepth < 0 ){
		return_error = new TypeError('Option "maxDepth" is not a number greater than or equal to zero.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( Array.isArray( options.excludeRegExpArray ) !== true ){
		return_error = new TypeError('Option "excludeRegExpArray" is not of type Array.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	for( const regexp of options.excludeRegExpArray ){
		if( !( regexp instanceof RegExp ) ){
			return_error = new TypeError(`Option "excludeRegExpArray" contains a non-RegExp value: ${regexp}`);
			return_error.code = 'ERR_INVALID_ARG_VALUE';
			throw return_error;
		}
	}
	if( typeof( options.hash ) !== 'boolean' ){
		return_error = new TypeError('Option "hash" is not of type boolean.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( typeof( options.sortBySize ) !== 'boolean' ){
		return_error = new TypeError('Option "sortBySize" is not of type boolean.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( isDefined( options.statOptions ) === true && typeof( options.statOptions ) !== 'object' ){
		return_error = new TypeError('Option "statOptions" is not of type object.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
	if( options.noop === true ){
		return Promise.resolve( null );
	}
	// Function
	target_path = options.normalisePath === true ? PathNS.normalize( options.path ) : options.path;
	root_item = new TreeItem( { path: target_path } );
	_return = root_item.processAsync( {
		recursive: options.recursive,
		stat: true,
		statOptions: options.statOptions,
		hash: options.hash,
		hashOptions: options.hashOptions,
		formatOptions: options.formatOptions,
		excludeRegExpArray: options.excludeRegExpArray,
		readdirOptions: options.readdirOptions,
		maxDepth: options.maxDepth,
		depth: 0,
		rootPath: root_item.absolutePath
	} ).then(
		() => {
			root_item.aggregate( { sortBySize: options.sortBySize } );
			return root_item;
		},
		( error ) => {
			return_error = new Error( `For path "${root_item.absolutePath}": dirstat caught error: ${error}`, { cause: error } );
			throw return_error;
		}
	);
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
} // dirstat

/**
### AmEntryModule
> Returns a promise which resolves to `true` if the current module, as in `import.meta.url`, is being executed directly from the commandline. Handles symlinks and [npx invoctions](https://stackoverflow.com/a/71925565) as well.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | \[Reserved\] Additional runtime options. |

#### Returns
| type | description |
| --- | --- |
| Promise<boolean> | A promise which resolves to `true` if the module specified by `import.meta.url` matches the one specified by `realpath( process.argv[1] )`; `false` if `process.argv[1]` is not a string (e.g. when running via `node -e`). |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | \[Reserved\] Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | No longer throws when `process.argv[1]` is undefined. |
| 0.1.1 | WIP |
*/
function AmEntryModule(){
	const FUNCTION_NAME = 'AmEntryModule';
	const argv1_path = process.argv[1];
	var return_error = null;
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${argv1_path}`});
	// Parametre checks
	if( typeof( argv1_path ) !== 'string' ){
		return Promise.resolve( false );
	}
	// Function
	var _return = FSNS.realpath( argv1_path, 'utf8' ).then(
		( real_path ) => {
			var real_url = URLNS.pathToFileURL( real_path );
			return ( import.meta.url === real_url.href );
		},
		( error ) => {
			return_error = new Error( `Caught an error when calling realpath with path=${argv1_path}: ${error}`, { cause: error } );
			throw return_error;
		}
	);
	// Return
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
}

const NAMESPACE = {};
Object.defineProperties( NAMESPACE, {
	fs: {
		value: FSNS,
		enumerable: true
	},
	path: {
		value: PathNS,
		enumerable: true
	},
	url: {
		value: URLNS,
		enumerable: true
	},
	os: {
		value: OSNS,
		enumerable: true
	},
	hjson: {
		value: HJSON,
		enumerable: true
	},
	getHJSONFromPath: {
		value: getHJSONFromPath,
		enumerable: true
	},
	getHJSONFromObject: {
		value: getHJSONFromObject,
		enumerable: true
	},
	writeHJSONToPath: {
		value: writeHJSONToPath,
		enumerable: true
	},
	getDirentArrayFromDirectoryPath: {
		value: getDirentArrayFromDirectoryPath,
		enumerable: true
	},
	getUnixTypeFromStatObject: {
		value: getUnixTypeFromStatObject,
		enumerable: true
	},
	getUnixTypeFromDirentObject: {
		value: getUnixTypeFromDirentObject,
		enumerable: true
	},
	getPathFromDirentObject: {
		value: getPathFromDirentObject,
		enumerable: true
	},
	isExcludedFromPath: {
		value: isExcludedFromPath,
		enumerable: true
	},
	addSizes: {
		value: addSizes,
		enumerable: true
	},
	createChildThis: {
		value: createChildThis,
		enumerable: true
	},
	statThis: {
		value: statThis,
		enumerable: true
	},
	hashThis: {
		value: hashThis,
		enumerable: true
	},
	processAsyncThis: {
		value: processAsyncThis,
		enumerable: true
	},
	aggregateThis: {
		value: aggregateThis,
		enumerable: true
	},
	serialiseThis: {
		value: serialiseThis,
		enumerable: true
	},
	TreeItem: {
		value: TreeItem,
		enumerable: true
	},
	TreeRoot: {
		value: TreeRoot,
		enumerable: true
	},
	getNameFromPath: {
		value: getNameFromPath,
		enumerable: true
	},
	getDirectoryFromPath: {
		value: getDirectoryFromPath,
		enumerable: true
	},
	getPathFromRoot: {
		value: getPathFromRoot,
		enumerable: true
	},
	getPathFromCWD: {
		value: getPathFromCWD,
		enumerable: true
	},
	getPathFromHome: {
		value: getPathFromHome,
		enumerable: true
	},
	addUnixType: {
		value: addUnixType,
		enumerable: true
	},
	getFormattedStat: {
		value: getFormattedStat,
		enumerable: true
	},
	statPath: {
		value: statPath,
		enumerable: true
	},
	statOptions: {
		value: statOptions,
		enumerable: true
	},
	dirstat: {
		value: dirstat,
		enumerable: true
	},
	AmEntryModule: {
		value: AmEntryModule,
		enumerable: true
	}
} );

export { NAMESPACE as default, getHJSONFromPath, getHJSONFromObject, writeHJSONToPath, getDirentArrayFromDirectoryPath, getUnixTypeFromStatObject, getUnixTypeFromDirentObject, getPathFromDirentObject, isExcludedFromPath, addSizes, createChildThis, statThis, hashThis, processAsyncThis, aggregateThis, serialiseThis, TreeItem, TreeRoot, getNameFromPath, getDirectoryFromPath, getPathFromRoot, getPathFromCWD, getPathFromHome, addUnixType, getFormattedStat, statPath, statOptions, dirstat, AmEntryModule };

// Main
if( await AmEntryModule() === true ){

}


// cno-files.js EOF
