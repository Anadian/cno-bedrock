#!/usr/bin/env node
/**
# [cno-tree.js](src/cno-tree.js)
> Micropackage: Generic tree object.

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
export default function Tree( input_options ){
	if( !new.target ){
		return new Tree( input_options );
	}
	Object.defineProperties( this, {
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
			if( !( key in this ) ){ // Don't overwrite the properties defined above (`_cache`, `parentObject`, etc)
				this[key] = input_options[key];
			}
		}
	}
	this.parentObject = input_options?.parentObject;
	this.previousObject = input_options?.previousObject;
	this.nextObject = input_options?.nextObject;
	this.childrenArray = input_options?.childrenArray ?? [];
	annotateThis.call( this );
	return this;
}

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
	} else if( errors_array.length === 1 ) /* c8 ignore start */{
		return_error = errors_array[0];
		throw return_error;
	} /* c8 ignore stop */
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
### Root
> Root node of a [Tree](#tree); pairs a `Tree` node with a name.

#### Parametres
| name | type | description |
| --- | --- | --- |
| input_options | object | Run-time options. \[default: {}\] |

##### `options` Properties
| name | type | default | description |
| --- | --- | --- | --- |
| tree | object | null | The root `Tree` node; a new one is created if `null`. |
| name | string | '[root]' | The name of the root node. |
| children | Array | null | The children of the root node; a new empty array is used if `null`. |

#### History
| version | change |
| --- | --- |
| 0.1.1 | WIP |
*/
function Root( input_options ){
	if( !new.target ){
		return new Root( input_options );
	}
	const DEFAULT_OPTIONS = {
		tree: null,
		name: '[root]',
		children: null
	};
	var options = deriveOptions.call( this, input_options, DEFAULT_OPTIONS );
	Object.defineProperties( this, {
		_tree: {
			value: options.tree ?? new Tree()
		},
		name: {
			value: options.name
		},
		children: {
			value: options.children ?? []
		}
	} );
	return this;
}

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
	/*const FUNCTION_NAME = 'Tree.prototype.countChildren';
	console.log( '%s entered', FUNCTION_NAME );
	var _return = Number.NaN;
	try{
		_return = this.childrenArray.length;
	} catch( error ){
		console.error( `${FUNCTION_NAME} caught error: ${error}` );
	}
	console.log( '%s returned %d', FUNCTION_NAME, _return );
	return _return;*/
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
| object | The childobject at the given index. |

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
### Tree.prototype.addChild
> Adds the given child object to the node's `childrenArray`, links it to this node and its siblings, and returns the index of the new child. Anything which isn't already a [Tree](#tree) node is wrapped in one first.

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
Tree.prototype.addChild = function( child_object ){
	var child = child_object;
	if( !( child instanceof Tree ) ){
		child = Tree( child_object );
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

//## Exports
/*const NAMESPACE = {};
Object.defineProperties( NAMESPACE, {
} );

export { NAMESPACE as default };*/

// cno-tree.js EOF

