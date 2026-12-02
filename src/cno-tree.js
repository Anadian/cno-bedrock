#!/usr/bin/env node
/**
# [cno-tree.js](src/cno-tree.js)
> Micropackage: Generic tree object and generic tree-processing algorithms.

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
	import TimedCacheMap from './cno-timed-cache-map.js';
	import deriveOptions from './cno-options.js';
	import { annotateThis, removeFromArrayAt, isDefined } from './cno-utility.js';
	import { assertInstanceof, assertTruthy } from './cno-assert.js'
	//## Standard
	//## External

//# Constants
const FILENAME = 'cno-tree.js';
//## Errors

//# Global Variables
/**## Functions*/
/**
### initialiseTree
> Initialises an object as a [Tree](#tree) node. This is the shared constructor body used by `Tree` and its subclasses; it exists so a subclass can initialise `this` without triggering the callable-without-new guard on `Tree`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| instance | object | The object to initialise. |
| input_options | object | Run-time options. \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| object | The initialised instance. |
*/
function initialiseTree( instance, input_options = null ){
	input_options = input_options ?? null;
	Object.defineProperties( instance, {
		_cache: {
			value: new TimedCacheMap()
		},
		parentObject: {
			enumerable: true,
			get(){
				return this._cache.get( 'parentObject' );
			},
			set( value ){
				return this._cache.set( 'parentObject', value );
			}
		},
		previousObject: {
			enumerable: true,
			get(){
				return this._cache.get( 'previousObject' );
			},
			set( value ){
				return this._cache.set( 'previousObject', value );
			}
		},
		nextObject: {
			enumerable: true,
			get(){
				return this._cache.get( 'nextObject' );
			},
			set( value ){
				return this._cache.set( 'nextObject', value );
			}
		},
		childrenArray: {
			enumerable: true,
			get(){
				return this._cache.get( 'childrenArray' );
			},
			set( value ){
				return this._cache.set( 'childrenArray', value );
			}
		}
	} );
	if( isDefined( input_options ) ){
		for( const key of Object.keys( input_options ) ){
			if( !( key in instance ) ){ // Don't overwrite the properties defined above (`_cache`, `parentObject`, etc)
				instance[key] = input_options[key];
			}
		}
	}
	instance.parentObject = input_options?.parentObject ?? input_options?.parentItem;
	instance.previousObject = input_options?.previousObject;
	instance.nextObject = input_options?.nextObject;
	instance.childrenArray = input_options?.childrenArray ?? input_options?.children ?? [];
	annotateThis.call( instance );
	return instance;
}
/**
### Tree
> Generic tree node. Stores a parent, previous and next sibling, and an array of children. Can be called with or without `new`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: null\] |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Added a named export, the `initialise` hook, a child factory, compatibility aliases, and generic aggregation, serialisation, and traversal hooks. |
*/
export default function Tree( input_options ){
	if( !new.target ){
		return new Tree( input_options );
	}
	return initialiseTree( this, input_options );
}
Tree.initialise = initialiseTree;

/**
### Tree.assertTree
> Throws if the given object isn't a structurally-valid [Tree](#tree) node: an instance of `Tree` with a `childrenArray` and, if `previousObject`/`nextObject` are defined, instances of `Tree`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_object | object | The object to check. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_ASSERTION_INSTANCEOF' | AssertionError | Thrown if `input_object` isn't an instance of `Tree`. |
| 'ERR_ASSERTION_TRUTHY' | AssertionError | Thrown if `input_object.childrenArray` isn't an array. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
Tree.assertTree = function( input_object ){
	var errors_array = [];
	var return_error = null;
	try{
		assertInstanceof( input_object, Tree );
	} catch(error){
		return_error = new Error(`input_object not an instance of Tree: ${error?.insp?.() ?? error}`);
		return_error.cause = error;
		errors_array.push( return_error );
	}
	try{
		if( isDefined( input_object?.previousObject ) ){
			assertInstanceof( input_object.previousObject, Tree );
		}
	} catch(error){
		return_error = new Error(`previousObject is defined but not an instance of Tree: ${error?.insp?.() ?? error}`);
		return_error.cause = error;
		errors_array.push( return_error );
	}
	try{
		if( isDefined( input_object?.nextObject ) ){
			assertInstanceof( input_object.nextObject, Tree );
		}
	} catch(error){
		return_error = new Error(`nextObject is defined but not an instance of Tree: ${error?.insp?.() ?? error}`);
		return_error.cause = error;
		errors_array.push( return_error );
	}
	try{
		assertTruthy( Array.isArray( input_object?.childrenArray ) );
	} catch(error){
		return_error = new Error(`assertTruthy(Array.isArray( input_object.childrenArray ) ) threw an error: ${error?.insp?.() ?? error}`);
		return_error.cause = error;
		errors_array.push( return_error );
	}
	// Return
	if( errors_array.length > 1 ){
		return_error = new AggregateError( errors_array );
		throw return_error;
	} else if( errors_array.length === 1 ){
		return_error = errors_array[0];
		throw return_error;
	}
} // Tree.assertTree

Tree.isTree = function( input_object ){
	var _return = true;
	try{
		Tree.assertTree( input_object );
	} catch( error ){
		_return = false;
		this?.logger?.log( 'Tree.isTree caught error: %o', error );
	}
	return _return;
}

/**
### Tree.prototype.children
> Alias for `childrenArray`, provided for compatibility with `TreeItem`.

### Tree.prototype.parentItem
> Alias for `parentObject`, provided for compatibility with `TreeItem`.
*/
Object.defineProperties( Tree.prototype, {
	children: {
		enumerable: true,
		configurable: true,
		get(){
			return this.childrenArray;
		},
		set( value ){
			this.childrenArray = value;
		}
	},
	parentItem: {
		enumerable: true,
		configurable: true,
		get(){
			return this.parentObject;
		},
		set( value ){
			this.parentObject = value;
		}
	}
} );

/**
### Tree.prototype.countChildren
> Returns the number of children in the node's `childrenArray`.

#### Returns
| type | description |
| --- | --- |
| number | The length of the array. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
Tree.prototype.countChildren = function(){
	return this.childrenArray.length;
}
/**
### Tree.prototype.getChild
> Returns the child at the given index from the node's `childrenArray`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| index | number | The index of the child to retrieve. |

#### Returns
| type | description |
| --- | --- |
| object | The child object at the given index. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
Tree.prototype.getChild = function( index ){
	var _return = this.childrenArray[index];
	return _return;
}
/**
### Tree.prototype.createChildNode
> Creates a new child node using the current constructor. Subclasses such as `TreeItem` therefore create children of their own type.

#### Parametres
| name | type | description |
| --- | --- | --- |
| child_options | object | Options for the new child. \[default: null\] |

#### Returns
| type | description |
| --- | --- |
| object | The new child node, not yet added to the tree. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | Introduced. |
*/
Tree.prototype.createChildNode = function( child_options = null ){
	return new this.constructor( { ...( child_options ?? {} ), parentObject: this } );
}
/**
### Tree.prototype.addChild
> Adds the given child object to the node's `childrenArray`, links it to this node and its siblings, and returns the index of the new child. Anything which isn't already a [Tree](#tree) node is created via `createChildNode`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| child_object | object | The object to add as a new child. |

#### Returns
| type | description |
| --- | --- |
| number | The index of the newly added child. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
Tree.prototype.addChild = function( child_object = null ){
	var child = child_object;
	if( !( child instanceof Tree ) ){
		child = this.createChildNode( child_object );
	}
	var child_array = this.childrenArray;
	var previous_object = child_array[child_array.length - 1];
	// Link the new child into the tree
	child.parentObject = this;
	if( isDefined( previous_object ) ){
		child.previousObject = previous_object;
		previous_object.nextObject = child;
	}
	child_array.push( child );
	this.childrenArray = child_array;
	return child_array.length - 1;
}
/**
### Tree.prototype.removeChild
> Removes the child at the given index from the node's `childrenArray`, unlinks it from its parent and siblings, and returns the new length of the array.

#### Parametres
| name | type | description |
| --- | --- | --- |
| index | number | The index of the child to remove. |

#### Returns
| type | description |
| --- | --- |
| number | The length of the resulting array. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
Tree.prototype.removeChild = function( index ){
	var child_array = this.childrenArray;
	if( !Number.isInteger( index ) || index < 0 || index >= child_array.length ){
		return child_array.length;
	}
	var child = child_array[index];
	var previous_object = child?.previousObject;
	var next_object = child?.nextObject;
	// Relink the remaining siblings; assignment to an optional-chain is a syntax error, hence the explicit checks.
	if( isDefined( previous_object ) ){
		previous_object.nextObject = next_object;
	}
	if( isDefined( next_object ) ){
		next_object.previousObject = previous_object;
	}
	if( child instanceof Tree ){
		child.parentObject = undefined;
		child.previousObject = undefined;
		child.nextObject = undefined;
	}
	this.childrenArray = removeFromArrayAt( child_array, index );
	return this.childrenArray.length;
}
/**
### addSizes
> Adds two apparent-size values together, supporting any mix of number- and `BigInt`-valued sizes.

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
| 0.1.1 | Moved from `cno-files`. |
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
### Tree.prototype.getOwnSize
> Returns the node's own apparent size. Generic `Tree` nodes use `size` if present; subclasses may override.

#### Returns
| type | description |
| --- | --- |
| number\|BigInt | The node's own size, or `0`. |
*/
Tree.prototype.getOwnSize = function(){
	return this.size ?? 0;
}
/**
### Tree.prototype.getUnixType
> Returns the node's kind. Generic `Tree` nodes use `unixType` if present; subclasses may override.

#### Returns
| type | description |
| --- | --- |
| string\|undefined | The node's kind, or `undefined`. |
*/
Tree.prototype.getUnixType = function(){
	return this.unixType;
}
/**
### Tree.prototype.aggregate
> Computes dirstat-like aggregate statistics for the tree rooted at this node. Generic; filesystem subclasses supply `size` and `unixType`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: null\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |
| sortBySize | boolean | false | Whether to sort every node's children by `totalSize`, largest first. |

#### Returns
| type | description |
| --- | --- |
| object | The node itself, for chaining. |
*/
Tree.prototype.aggregate = function( input_options = null ){
	const FUNCTION_NAME = 'Tree.prototype.aggregate';
	const DEFAULT_OPTIONS = {
		sortBySize: false
	};
	var options = {};
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${this?.absolutePath}`});
	options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS );
	const accumulate_subtree = ( node ) => {
		var total_size = typeof( node?.getOwnSize ) === 'function' ? node.getOwnSize() : ( node?.size ?? 0 );
		var file_count = 0;
		var directory_count = 0;
		var other_count = 0;
		var unix_type = typeof( node?.getUnixType ) === 'function' ? node.getUnixType() : node?.unixType;
		if( unix_type === 'file' ) file_count = 1;
		else if( unix_type === 'directory' ) directory_count = 1;
		else if( isDefined( unix_type ) === true ) other_count = 1;
		for( const child of ( node?.childrenArray ?? node?.children ?? [] ) ){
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
			( node.childrenArray ?? node.children ?? [] ).sort( ( a, b ) => Number( b.totalSize ) - Number( a.totalSize ) );
		}
		if( parent_total_size == null || Number( parent_total_size ) === 0 ){
			node.percentageOfParent = 100;
		} else{
			node.percentageOfParent = ( Number( node.totalSize ) / Number( parent_total_size ) ) * 100;
		}
		for( const child of ( node.childrenArray ?? node.children ?? [] ) ){
			distribute( child, node.totalSize );
		}
	};
	accumulate_subtree( this );
	distribute( this, null );
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${this?.absolutePath}`});
	return this;
}
/**
### Tree.prototype.getSerialisableProperties
> Returns the node-specific properties to include in `serialise`. Generic `Tree` nodes return an empty object; subclasses such as `TreeItem` override this.

#### Returns
| type | description |
| --- | --- |
| object | A plain object of serialisable properties. |
*/
Tree.prototype.getSerialisableProperties = function(){
	return {};
}
/**
### Tree.prototype.serialise
> Returns a plain-object representation of the tree rooted at this node. Generic; subclasses supply node-specific properties through `getSerialisableProperties`.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: null\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |
| recursive | boolean | true | Whether to include the serialised `children` of the node. |

#### Returns
| type | description |
| --- | --- |
| object | A plain object representation of the tree. |
*/
Tree.prototype.serialise = function( input_options = null ){
	const FUNCTION_NAME = 'Tree.prototype.serialise';
	const DEFAULT_OPTIONS = {
		recursive: true
	};
	var options = {};
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${this?.absolutePath}`});
	options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS );
	var output_object = { ...this.getSerialisableProperties() };
	if( options.recursive === true ){
		output_object.children = ( this.childrenArray ?? [] ).map( ( child ) => {
			return typeof( child?.serialise ) === 'function' ? child.serialise( { recursive: true } ) : child;
		} );
	} else{
		output_object.children = [];
	}
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned object with ${output_object.children.length} children.`});
	return output_object;
}
/**
### Tree.prototype.validateProcessOptions
> Validates the generic process options. Subclasses can extend this to validate their own options.

#### Parametres
| name | type | description |
| --- | --- | --- |
| options | object | The derived options. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown if `maxDepth` is not a number greater than or equal to zero. |
*/
Tree.prototype.validateProcessOptions = function( options ){
	if( typeof( options.maxDepth ) !== 'number' || Number.isNaN( options.maxDepth ) || options.maxDepth < 0 ){
		var return_error = new TypeError('Option "maxDepth" is not a number greater than or equal to zero.');
		return_error.code = 'ERR_INVALID_ARG_TYPE';
		throw return_error;
	}
}
/**
### Tree.prototype.getRootPath
> Returns the path used as the root for relative-path calculations. Generic nodes return `null`; filesystem subclasses override this.

#### Returns
| type | description |
| --- | --- |
| string\|null | The root path, or `null`. |
*/
Tree.prototype.getRootPath = function(){
	return null;
}
/**
### Tree.prototype.processSelf
> Processes the node itself. Generic nodes do nothing; filesystem subclasses override this to stat and hash.

#### Parametres
| name | type | description |
| --- | --- | --- |
| options | object | The derived options. |

#### Returns
| type | description |
| --- | --- |
| Promise<object> | A promise which resolves to the node. |
*/
Tree.prototype.processSelf = function( options ){
	return Promise.resolve( this );
}
/**
### Tree.prototype.populateChildren
> Populates the node's children before recursion. Generic nodes do nothing; filesystem subclasses override this to read directories.

#### Parametres
| name | type | description |
| --- | --- | --- |
| options | object | The derived options. |

#### Returns
| type | description |
| --- | --- |
| Promise<object> | A promise which resolves to the node. |
*/
Tree.prototype.populateChildren = function( options ){
	return Promise.resolve( this );
}
/**
### Tree.prototype.processAsync
> Asynchronously processes this node and, when `recursive` is `true`, its descendants. Generic traversal is handled here; subclasses provide the per-node and child-population hooks.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: null\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |
| recursive | boolean | false | Whether to descend into children. |
| maxDepth | number | Infinity | The maximum depth to descend; must be `>= 0`. |
| depth | number | 0 | The depth of this node; incremented automatically. |
| rootPath | string | `getRootPath()` | The path used as the root for relative-path calculations. |

#### Returns
| type | description |
| --- | --- |
| Promise<object> | A promise which resolves to the node itself once it and its processed descendants have been handled. |

#### Throws
| code | type | condition |
| --- | --- | --- |
| 'ERR_INVALID_ARG_TYPE' | TypeError | Thrown synchronously if a given option isn't of the correct type. |
*/
Tree.prototype.processAsync = function( input_options = null ){
	const FUNCTION_NAME = 'Tree.prototype.processAsync';
	const DEFAULT_OPTIONS = {
		recursive: false,
		maxDepth: Number.POSITIVE_INFINITY,
		depth: 0
	};
	var options = {};
	var _return = null;
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `received: ${this?.absolutePath}`});
	options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS );
	this.validateProcessOptions( options );
	if( options.noop === true ){
		return Promise.resolve( this );
	}
	var root_path = options.rootPath ?? this.getRootPath();
	_return = Promise.resolve( this ).then(
		() => this.processSelf( options ),
		null
	).then(
		() => {
			if( options.recursive === true && options.depth < options.maxDepth ){
				return this.populateChildren( options ).then(
					() => {
						var child_promises = ( this.childrenArray ?? [] ).map( ( child ) => child.processAsync( {
							...options,
							depth: options.depth + 1,
							rootPath: root_path
						} ) );
						return Promise.all( child_promises ).then( () => this );
					},
					null
				);
			}
			return this;
		},
		null
	);
	this?.logger?.log({file: FILENAME, function: FUNCTION_NAME, level: 'debug', message: `returned: ${_return}`});
	return _return;
}

//## Exports
export { Tree, addSizes };

// cno-tree.js EOF
