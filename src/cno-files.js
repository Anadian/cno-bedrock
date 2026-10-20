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
	import { getNowISO } from './cno-time.js';
	import { isDefined, isStrictlyNotEqual } from './cno-utility.js';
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

function getDirentArrayFromDirectoryPath( path = '' ){
	var _return = null;
	var return_error = null;
	_return = FSNS.readdir( path, { encoding: 'utf8', withFileTypes: true } ).then(
		null,
		( error ) => {
			return_error = new Error( `For path "${path}": FSNS.readdir rejected with error: ${error}`, { cause: error } );
			throw return_error;
		}
	);
	return _return;
}
function getUnixTypeFromStatObject( stat_object ){
	var _return = '';
	switch( ( stat_object.mode & FSNS.constants.S_IFMT ) ){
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
function getUnixTypeFromDirentObject( dirent_object ){
	var _return = '';
	if( dirent_object.isFile() || dirent_object.isDirectory() || dirent_object.isSymbolicLink ){
		if( dirent_object.isFile() ) _return = 'file';
		else if( dirent_object.isDirectory() ) _return = 'directory';
		else if( dirent_object.isSymbolicLink() ) _return = 'symbolic-link';
		else _return = 'unknown';
	} else if( dirent_object.isFIFO() || dirent_object.isCharacterDevice() || dirent_object.isBlockDevice() || dirent_object.isSocket ){
		if( dirent_object.isFIFO() ) _return = 'fifo';
		else if( dirent_object.isCharacterDevice() ) _return = 'character-device';
		else if( dirent_object.isBlockDevice() ) _return = 'block-device';
		else if( dirent_object.isSocket() ) _return = 'socket';
		else _return = 'unknown';
	} else{
		_return = 'unknown';
	}
	return _return;
}
function getPathFromDirentObject( dirent_object ){
	var _return = null;
	var return_error = null;
	try{
		_return = PathNS.join( dirent_object.parentPath, dirent_object.name );
	} catch(error){
		return_error = new Error(`PathNS.join threw an error: ${error}`);
		throw return_error;
	}
	return _return;
}
function createChildThis( child_options = null ){
	var options = Object.assign( {}, child_options, { parentItem: this } );
	return new TreeItem( options );
}
//function createChildItem( parent_item, name, child_options = null ){
//	var options = Object.assign( {}, child_options, { name: name, parentItem: parent_item } );
//	return new TreeItem( options );
//}
function statThis( input_options = null ){
	var _return = null;
	var return_error = null;
	_return = statOptions( { ...input_options, path: this.absolutePath } ).then(
		( stat_object ) => {
			this.statObject = stat_object;
			this.unixType = getUnixTypeFromStatObject( this.statObject );
		},
		( error ) => {
			return_error = new Error( `For ${this.name}: statOptions rejected with error: ${error}` );
			return_error.cause = error;
			throw return_error;
		}
	);
	return _return;
}
function hashThis( input_options = null ){
	const DEFAULT_OPTIONS = {
		hashOptions: {
			hash: 'sha256',
			prefix: false
		},
		formatOptions: {
			format: 'base16',
			prefix: false
		}
	};
	var _return = Promise.resolve( null );
	var return_error = null;
	var options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS );
	if( options.validationFunction( options ) === true ){
		if( options.noop !== true ){
			if( options.hashOptions.hash === 'sha256' ){
				_return = getSHA256FromFilePath( this.absolutePath, options.hashOptions );
				if( options.formatOptions.format === 'base16' ){
					_return = _return.then(
						( hash_buffer ) => {
							return getBase16FromBuffer( hash_buffer, options.formatOptions );
						},
						null
					);
				} else if( options.formatOptions.format === 'base64' ){
					_return = _return.then(
						( hash_buffer ) => {
							return getBase64FromBuffer( hash_buffer, options.formatOptions );
						},
						null
					);
				}
			}
			_return.then(
				( hash_string ) => {
					this[options.hashOptions.hash] = hash_string;
				},
				null
			);
		} // noop
	} // validationFunction
	return _return;
} // hashThis
function processAsyncThis( input_options = null ){
	const DEFAULT_OPTIONS = {
		recursive: false,
		stat: true,
		statOptions: null,
		hash: true,
		hashOptions: null
	};
	var _return = Promise.resolve( null );
	var options = deriveOptions.call( input_options, DEFAULT_OPTIONS );
	if( options.stat === true ) _return = _return.then(
		() => { return this.stat( options.statOptions ); },
		null
	);
	if( this.unixType === 'file' && options.hash === true ) _return = _return.then(
		() => { return this.hash( options.hashOptions ); },
		null
	);
	else if( this.unixType === 'directory' && options.recursive === true ){
		_return = _return.then(
			() => {
				_return = getDirentArrayFromDirectoryPath( this.absolutePath ).then(
					( dirent_array ) => {
						var child_promises = [];
						for( const dirent of dirent_array ){
							var child_index = this.addChild( { direntObject: dirent } );
							child_promises.push( this.children[--child_index].processAsync() );
						}
						return Promise.all( child_promises );
					},
					null
				);
				return _return;
			},
			null
		);
	}
	return _return;
}
function serialiseThis( input_object = null ){
	const DEFAULT_OPTIONS = {
		recursive: true
	};
	var _return = '';
	var options = deriveOptions.call( this, input_object, DEFAULT_OPTIONS );
	var this_object = {};
	for( const key of Object.keys( this ) ){
		if( isDefined( this[key] ) === true ) this_object[key] = this[key];
		if( options.recursive === true ){
			if( this.children.length > 0 ){
				for( const child of this.children ){
					child.toString();
				}
			} // 
		} // recursive
	} // for key
}

function getNameFromPath( input_path = null ){
	var _return = null;
	var return_error = null;
	var path_string = input_path ?? '.';
	var normalised_path = '';
	try{
		normalised_path = PathNS.normalize( path_string );
	} catch(error){
		return_error = new Error(`PathNS.normalize( '${path_string}' ) threw an error: ${error}`);
		return_error.cause = error;
		throw return_error;
	}
	try{
		_return = PathNS.basename( normalised_path );
	} catch(error){
		return_error = new Error(`PathNS.basename( '${normalised_path}' ) threw an error: ${error}`);
		return_error.cause = error;
		throw return_error;
	}
	return _return;
} // getNameFromPath
function getDirectoryFromPath( input_path = null ){
	var _return = null;
	var return_error = null;
	var path_string = input_path ?? '..';
	var normalised_path = '';
	try{
		normalised_path = PathNS.normalize( path_string );
	} catch(error){
		return_error = new Error(`PathNS.normalize( '${path_string}' ) threw an error: ${error}`);
		return_error.cause = error;
		throw return_error;
	}
	try{
		_return = PathNS.dirname( normalised_path );
	} catch(error){
		return_error = new Error(`PathNS.dirname( '${normalised_path}' ) threw an error: ${error}`);
		return_error.cause = error;
		throw return_error;
	}
	return _return;
} // getDirectoryFromPath
function TreeItem( input_options ){
	if( !new.target ){
		return new TreeItem( input_options );
	}
	/*var cache = {};
	Object.defineProperties( cache, {
		created: {
			value: getNowISO()
		},
		updated: {
			value: getNowISO(),
			writable: true
		},
		accessed: {
			value: getNowISO(),
			writable: true
		},
		relativePath: {
			value: null,
			writable: true
		},
		absolutePath: {
			value: null,
			writable: true
		},
		url: {
			value: null,
			writable: true
		},
		statObject: {
			value: null,
			writable: true
		},
		direntObject: {
			value: null,
			writable: true
		},
		unixType: {
			value: null,
			writable: true
		},
		hashBuffer: {
			value: null,
			writable: true
		}
	} );*/
	Object.defineProperties( this, {
		_cache: {
			value: new TimedCacheMap(),
			writable: true
		},
		_tree: {
			value: new Tree(),
			writable: true
		},
		name: {
			value: input_options.name ?? null, //input_options?.direntObject.name ?? getNameFromPath( input_options?.path ),
			enumerable: true
		},
		parentItem:{
			value: input_options.parentItem ?? null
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
					_return = PathNS.resolve( this.relativePath );
				}
				return _return;
			},
			set( value ){
				var _return = this._cache.set( 'absolutePath', value );
				this.url = URLNS.pathToFileURL( this.absolutePath );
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
				return this._cache.set( 'statObject', value );
			}
		},
		direntObject: {
			enumerable: true,
			get(){
				return this._cache.get( 'direntObject' );
			},
			set( value ){
				return this._cache.set( 'direntObject', value );
			}
		},

		absolutePath: {
			get(){
				var _return = this._cache.absolutePath ?? PathNS.resolve( this._cache.relativePath );
				this._cache.accessed = getNowISO();
				return _return;
			},
			set( value ){
				this._cache.absolutePath = value;
				this.url = URLNS.pathToFileURL( this._cache.absolutePath );
			},
			enumerable: true
		},
		url: {
			get(){
				var _return = this._cache.url ?? URLNS.pathToFileURL( this.absolutePath );
				this._cache.accessed = getNowISO();
				return _return;
			},
			set( value ){
				this._cache.url = value;
				this._cache.updated = getNowISO();
			},
			enumerable: true
		},
		unixType: {
			get(){
				var _return = this._cache.unixType;
				this._cache.accessed = getNowISO();
			},
			set( value ){
				this._cache.unixType = value;
				this._cache.updated = getNowISO();
			},
			enumerable: true
		},
		statObject: {
			get(){
				var _return = this._cache.statObject;
				this._cache.accessed = getNowISO();
				return _return;
			},
			set( value ){
				this._cache.statObject = value;
				this.unixType = getUnixTypeFromStatObject( this._cache.statObject );
			},
			enumerable: true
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
				var _return = 0;
				var new_child = this.createChildItem( child_options );
				_return = this.children.push( new_child );
				return _return;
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
		direntObject: {
			set( value ){
				this._cache.direntObject = value;
				this.name = this._cache.direntObject.name;
				this.relativePath = getPathFromDirentObject( this._cache.direntObject );
				this.unixType = getUnixTypeFromDirentObject( this._cache.direntObject );
			}
		}
	} );
	if( isDefined( input_options.direntObject ) ) this.direntObject = input_options.direntObject;
	if( isStrictlyNotEqual( input_options.relativePath, '' ) ) this.relativePath = input_options.relativePath; 
	else if( isStrictlyNotEqual( input_options.path, '' ) ) this.relativePath = input_options.path;
	else if( isDefined( this.parentItem ) ) this.relativePath = PathNS.join( this.parentItem.relativePath, this.name );
	if( isDefined( input_options.absolutePath ) ) this.absolutePath = input_options.absolutePath;
	if( isDefined( input_options.url ) ) this.url = input_options.url;
	if( isDefined( input_options.statObject ) ) this.statObject = input_options.statObject;
	if( isDefined( input_options.unixType ) ) this.unixType = input_options.unixType;
	// Add children
	return this;
}
TreeItem.createFromDirectory = function( input_directory = null ){
	var _return = null;
	var item = new TreeItem( { path: input_directory } );
	_return = item.processAsync( { recursive: true } );
	return _return;
}
function TreeRoot( input_options ){
	if( !new.target ){
		return new TreeRoot( input_options );
	}
	Object.defineProperties( this, {
		name: {
			value: '[root]',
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

function addUnixType( stat_object ){
	var _return = stat_object;
	switch( ( stat_object.mode & FSNS.cosntants.S_IFMT ) ){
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
| statObject | object | {} | The stat object to reformat. |
| propertyNames | object | { dev: 'deviceID', ino: 'inode', mode: '', nlink: 'numberOfLinks', uid: 'userID', gid: 'groupID', rdev: 'representsDevice', size: 'fileSize', blksize: 'blockSize', blocks: '', atime: 'accessTime', ctime: 'changeTime', mtime: 'modificationTime', birthtime: 'birthTime' } | Options for customising the format. See below. |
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
| followSymbolicLinks | boolean | false | `false` to stat the [file pointed to by a symlink](https://nodejs.org/api/fs.html#fspromisesstatpath-options) or `true` to stat the [symlink itself](https://nodejs.org/api/fs.html#fspromiseslstatpath-options). |
| bigint | boolean | false | Whether to return values as [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)s rather than regular numbers. |
| recursive | boolean | false | Whether to recursively stat any subdirectories and their children under path. |
| unixType | boolean | true | Whether to add a `unixType` property by [resolving the bitflags in the file mode bytes](https://nodejs.org/api/fs.html#file-type-constants). |
| sha256 | boolean | true | Whether to add a `sha256` property to the output containing the SHA2 256 hash digest as a hexadecimal string. |
| verbosePropertyNames | boolean | false | Whether to replace the normal technical stat object property names with more descriptive ones. |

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
| 0.0.1 | WIP |
*/
function statOptions( input_options = {} ){

	// Constants
	const FUNCTION_NAME = 'statOptions';
	const DEFAULT_OPTIONS = {
		path: '', // The path to stat.
		followSymbolicLinks: false, // `false` to stat the [file pointed to by a symlink](https://nodejs.org/api/fs.html#fspromisesstatpath-options) or `true` to stat the [symlink itself](https://nodejs.org/api/fs.html#fspromiseslstatpath-options).
		bigint: false, // Whether to return values as [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)s rather than regular numbers.
		unixType: true, // Whether to add a `unixType` property by [resolving the bitflags in the file mode bytes](https://nodejs.org/api/fs.html#file-type-constants).
		recursive: false,
		sha256: true, // Whether to add a `sha256` property to the output containing the SHA2 256 hash digest as a hexadecimal string.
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
					if( options.verbosePropertyNames === true ){
						_return = getFormattedStat( stat_object ).then(
							null,
							( error ) => {
								return_error = new Error( `For path=${options.path}:getFormattedStat rejected with error: ${error}` );
								return_error.cause = error;
								throw return_error;
							}
						);
					} else{
						_return = stat_object;
					}
					return _return;
				},
				( error ) => {
					return_error = new Error( `statPath rejected with error: ${error}` );
					return_error.cause = error;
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
### getTreeFromOptions dirstat
> Asynchronously returns an object with dirstat-like information for the given path.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: {}\] |

##### `options` Properties
| name | type | default | description |
| path | string | '' | The path to dirstat. Defaults dynamically to `process.cwd()`. |
| normalisePath | boolean | false | Whether to normalise the path before the dirstat. |
| recursive | boolean | true | Whether to recursively stat all child directories encountered in `path`. |
| excludeRegExpArray | Array | [] | An array of `RegExp` objects to use to filter out subpaths from being dirstat'd. |
| statOptions | object | null | An object containing options which effect what fields are present on each resultant file stat object. |
| readdirOptions | object | { encoding: 'utf8', withFileTypes: true } |

#### Returns
| type | description |
| --- | --- |
| Promise | A promise which resolves to a dirstat object of the given path. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.0.1 | WIP |
*/
function dirstat( input_options = null ){
	const FUNCTION_NAME = 'dirstat';
	const DEFAULT_OPTIONS = {
		path: '', // The path to dirstat. Defaults dynamically to `process.cwd()`.
		normalisePath: true,
		url: true,
		recursive: true, // Whether to recursively stat all child directories encountered in `path`.
		excludeRegExpArray: [], // An array of `RegExp` objects to use to filter out subpaths from being dirstat'd.
		statOptions: {
			followSymbolicLinks: true,
			bigint: true,
			sha256: true,
			formatOptions: null
		},
		readdirOptions: {
			encoding: 'utf8',
			withFileTypes: true,
			recursive: false
		}

	};// Variables
	var _return = null;
	var return_error = null;
	var options = {};
	var path = '';
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${arguments_array}`});
	// Parametre checks
	if( typeof(input_options) !== 'object' ){
		return_error = new TypeError('Param "input_options" is not of type object.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}

	// Options
	options = deriveOptions( this, input_options, DEFAULT_OPTIONS, ( pre_dynamic ) => {
			var post_dynamic = {};
			post_dynamic.path = pre_dynamic.path ?? process.cwd();
	} );
	if( options.validationFunction( options ) === true ){
		if( options.noop !== true ){
			// Function
			var item = {};
			item.path = options.path;
			item.name = PathNS.basename( options.path );
			item.absolutePath = PathNS.relative( '/', options.path );
			item.url = URLNS.pathToFileURL( item.absolutePath );
		}
		parent_object = { relativePath: path };
		parent_object.absolutePath = PathNS.relative( '/', parent_object.relativePath );
		parent_object.url = URLNS.pathToFileURL( parent_object.absolutePath );
		var parent_stat_promise = FSNS.stat( parent_object.absolutePath, options.statOptions ).then(
			( stat_object ) => {
				switch( ( stat_object.mode & FSNS.cosntants.S_IFMT ) ){
					case FSNS.constants.S_IFIFO: parent_object.unixType = 'fifo'; break;
					case FSNS.constants.S_IFCHR: parent_object.unixType = 'character-device'; break;
					case FSNS.constants.S_IFDIR: parent_object.unixType = 'directory'; break;
					case FSNS.constants.S_IFBLK: parent_object.unixType = 'block-device'; break;
					case FSNS.constants.S_IFREG: parent_object.unixType = 'file'; break;
					case FSNS.constants.S_IFLNK: parent_object.unixType = 'symbolic-link'; break;
					case FSNS.constants.S_IFSOCK: parent_object.unixType = 'socket'; break;
					default: parent_object.unixType = 'unknown'; break;
				}
				parent_object.statObject = stat_object;
				if( parent_object.unixType === 'file' ){
					// Get Hash
				}
			},
			( error ) => {
				return_error = new Error(`FSNS.stat threw an error: ${error}`);
				throw return_error;
			}
		); //FSNS.stat
	} // noop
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
| Promise<boolean> | A promise which resolves to `true` if the module specified by `import.meta.url` matches the one specified by `realpath( process.argv[1] )`. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | \[Reserved\] Thrown if a given argument isn't of the correct type. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
function AmEntryModule(){
	const argv1_path = process.argv[1];
	var return_error = null;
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
	TreeItem: {
		value: TreeItem,
		enumerable: true
	},
	TreeRoot: {
		value: TreeRoot,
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
	/*readDirectory: {
		value: readDirectory,
		enumerable: true
	},*/
	getPathFromHome: {
		value: getPathFromHome,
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
	}
} );

export { NAMESPACE as default, getHJSONFromPath, getHJSONFromObject, getDirentArrayFromDirectoryPath, TreeItem };

// Main
if( await AmEntryModule() === true ){

}


// cno-files.js EOF

