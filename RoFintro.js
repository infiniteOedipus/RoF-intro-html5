(function (cjs, an) {

var p; // shortcut to reference prototypes
var lib={};var ss={};var img={};
lib.ssMetadata = [
		{name:"RoFintro_atlas_1", frames: [[0,0,1673,362],[0,364,1673,362],[0,728,950,550],[952,728,950,550],[0,1280,950,550],[952,1280,950,550]]},
		{name:"RoFintro_atlas_2", frames: [[0,0,950,550],[952,0,950,550],[0,552,950,550],[952,552,950,550],[0,1104,950,550],[952,1104,950,550]]},
		{name:"RoFintro_atlas_3", frames: [[0,1104,1672,273],[0,1379,1672,273],[952,552,850,450],[0,0,950,550],[952,0,950,550],[0,552,950,550]]},
		{name:"RoFintro_atlas_4", frames: [[0,1960,1352,58],[852,904,1007,125],[852,1031,1007,125],[0,1808,1442,150],[852,1158,920,136],[0,0,850,450],[852,0,850,450],[0,452,850,450],[852,452,850,450],[0,904,850,450],[852,1296,350,350],[852,1648,950,113],[0,1356,850,450]]},
		{name:"RoFintro_atlas_5", frames: [[714,160,248,99],[964,160,248,99],[0,0,1352,58],[1711,0,330,108],[1711,110,330,108],[1354,0,355,189],[714,60,532,98],[1618,220,173,43],[1793,220,173,43],[1214,191,200,44],[1416,191,200,44],[1214,237,173,43],[0,60,355,189],[357,60,355,189]]}
];


(lib.AnMovieClip = function(){
	this.actionFrames = [];
	this.ignorePause = false;
	this.currentSoundStreamInMovieclip;
	this.soundStreamDuration = new Map();
	this.streamSoundSymbolsList = [];

	this.gotoAndPlayForStreamSoundSync = function(positionOrLabel){
		cjs.MovieClip.prototype.gotoAndPlay.call(this,positionOrLabel);
	}
	this.gotoAndPlay = function(positionOrLabel){
		this.clearAllSoundStreams();
		var pos = this.timeline.resolve(positionOrLabel);
		if (pos != null) { this.startStreamSoundsForTargetedFrame(pos); }
		cjs.MovieClip.prototype.gotoAndPlay.call(this,positionOrLabel);
	}
	this.play = function(){
		this.clearAllSoundStreams();
		this.startStreamSoundsForTargetedFrame(this.currentFrame);
		cjs.MovieClip.prototype.play.call(this);
	}
	this.gotoAndStop = function(positionOrLabel){
		cjs.MovieClip.prototype.gotoAndStop.call(this,positionOrLabel);
		this.clearAllSoundStreams();
	}
	this.stop = function(){
		cjs.MovieClip.prototype.stop.call(this);
		this.clearAllSoundStreams();
	}
	this.startStreamSoundsForTargetedFrame = function(targetFrame){
		for(var index=0; index<this.streamSoundSymbolsList.length; index++){
			if(index <= targetFrame && this.streamSoundSymbolsList[index] != undefined){
				for(var i=0; i<this.streamSoundSymbolsList[index].length; i++){
					var sound = this.streamSoundSymbolsList[index][i];
					if(sound.endFrame > targetFrame){
						var targetPosition = Math.abs((((targetFrame - sound.startFrame)/lib.properties.fps) * 1000));
						var instance = playSound(sound.id);
						var remainingLoop = 0;
						if(sound.offset){
							targetPosition = targetPosition + sound.offset;
						}
						else if(sound.loop > 1){
							var loop = targetPosition /instance.duration;
							remainingLoop = Math.floor(sound.loop - loop);
							if(targetPosition == 0){ remainingLoop -= 1; }
							targetPosition = targetPosition % instance.duration;
						}
						instance.loop = remainingLoop;
						instance.position = Math.round(targetPosition);
						this.InsertIntoSoundStreamData(instance, sound.startFrame, sound.endFrame, sound.loop , sound.offset);
					}
				}
			}
		}
	}
	this.InsertIntoSoundStreamData = function(soundInstance, startIndex, endIndex, loopValue, offsetValue){ 
 		this.soundStreamDuration.set({instance:soundInstance}, {start: startIndex, end:endIndex, loop:loopValue, offset:offsetValue});
	}
	this.clearAllSoundStreams = function(){
		this.soundStreamDuration.forEach(function(value,key){
			key.instance.stop();
		});
 		this.soundStreamDuration.clear();
		this.currentSoundStreamInMovieclip = undefined;
	}
	this.stopSoundStreams = function(currentFrame){
		if(this.soundStreamDuration.size > 0){
			var _this = this;
			this.soundStreamDuration.forEach(function(value,key,arr){
				if((value.end) == currentFrame){
					key.instance.stop();
					if(_this.currentSoundStreamInMovieclip == key) { _this.currentSoundStreamInMovieclip = undefined; }
					arr.delete(key);
				}
			});
		}
	}

	this.computeCurrentSoundStreamInstance = function(currentFrame){
		if(this.currentSoundStreamInMovieclip == undefined){
			var _this = this;
			if(this.soundStreamDuration.size > 0){
				var maxDuration = 0;
				this.soundStreamDuration.forEach(function(value,key){
					if(value.end > maxDuration){
						maxDuration = value.end;
						_this.currentSoundStreamInMovieclip = key;
					}
				});
			}
		}
	}
	this.getDesiredFrame = function(currentFrame, calculatedDesiredFrame){
		for(var frameIndex in this.actionFrames){
			if((frameIndex > currentFrame) && (frameIndex < calculatedDesiredFrame)){
				return frameIndex;
			}
		}
		return calculatedDesiredFrame;
	}

	this.syncStreamSounds = function(){
		this.stopSoundStreams(this.currentFrame);
		this.computeCurrentSoundStreamInstance(this.currentFrame);
		if(this.currentSoundStreamInMovieclip != undefined){
			var soundInstance = this.currentSoundStreamInMovieclip.instance;
			if(soundInstance.position != 0){
				var soundValue = this.soundStreamDuration.get(this.currentSoundStreamInMovieclip);
				var soundPosition = (soundValue.offset?(soundInstance.position - soundValue.offset): soundInstance.position);
				var calculatedDesiredFrame = (soundValue.start)+((soundPosition/1000) * lib.properties.fps);
				if(soundValue.loop > 1){
					calculatedDesiredFrame +=(((((soundValue.loop - soundInstance.loop -1)*soundInstance.duration)) / 1000) * lib.properties.fps);
				}
				calculatedDesiredFrame = Math.floor(calculatedDesiredFrame);
				var deltaFrame = calculatedDesiredFrame - this.currentFrame;
				if((deltaFrame >= 0) && this.ignorePause){
					cjs.MovieClip.prototype.play.call(this);
					this.ignorePause = false;
				}
				else if(deltaFrame >= 2){
					this.gotoAndPlayForStreamSoundSync(this.getDesiredFrame(this.currentFrame,calculatedDesiredFrame));
				}
				else if(deltaFrame <= -2){
					cjs.MovieClip.prototype.stop.call(this);
					this.ignorePause = true;
				}
			}
		}
	}
}).prototype = p = new cjs.MovieClip();
// symbols:



(lib.CachedBmp_15 = function() {
	this.initialize(ss["RoFintro_atlas_5"]);
	this.gotoAndStop(0);
}).prototype = p = new cjs.Sprite();



(lib.CachedBmp_14 = function() {
	this.initialize(ss["RoFintro_atlas_5"]);
	this.gotoAndStop(1);
}).prototype = p = new cjs.Sprite();



(lib.CachedBmp_13 = function() {
	this.initialize(ss["RoFintro_atlas_4"]);
	this.gotoAndStop(0);
}).prototype = p = new cjs.Sprite();



(lib.CachedBmp_12 = function() {
	this.initialize(ss["RoFintro_atlas_5"]);
	this.gotoAndStop(2);
}).prototype = p = new cjs.Sprite();



(lib.CachedBmp_11 = function() {
	this.initialize(ss["RoFintro_atlas_1"]);
	this.gotoAndStop(0);
}).prototype = p = new cjs.Sprite();



(lib.CachedBmp_10 = function() {
	this.initialize(ss["RoFintro_atlas_1"]);
	this.gotoAndStop(1);
}).prototype = p = new cjs.Sprite();



(lib.CachedBmp_9 = function() {
	this.initialize(ss["RoFintro_atlas_3"]);
	this.gotoAndStop(0);
}).prototype = p = new cjs.Sprite();



(lib.CachedBmp_8 = function() {
	this.initialize(ss["RoFintro_atlas_3"]);
	this.gotoAndStop(1);
}).prototype = p = new cjs.Sprite();



(lib.CachedBmp_3 = function() {
	this.initialize(ss["RoFintro_atlas_4"]);
	this.gotoAndStop(1);
}).prototype = p = new cjs.Sprite();



(lib.CachedBmp_4 = function() {
	this.initialize(ss["RoFintro_atlas_4"]);
	this.gotoAndStop(2);
}).prototype = p = new cjs.Sprite();



(lib.CachedBmp_2 = function() {
	this.initialize(ss["RoFintro_atlas_4"]);
	this.gotoAndStop(3);
}).prototype = p = new cjs.Sprite();



(lib.CachedBmp_1 = function() {
	this.initialize(ss["RoFintro_atlas_4"]);
	this.gotoAndStop(4);
}).prototype = p = new cjs.Sprite();



(lib.Bitmap1 = function() {
	this.initialize(ss["RoFintro_atlas_3"]);
	this.gotoAndStop(2);
}).prototype = p = new cjs.Sprite();



(lib.chariot_bg = function() {
	this.initialize(ss["RoFintro_atlas_1"]);
	this.gotoAndStop(2);
}).prototype = p = new cjs.Sprite();



(lib.chariot_body = function() {
	this.initialize(ss["RoFintro_atlas_1"]);
	this.gotoAndStop(3);
}).prototype = p = new cjs.Sprite();



(lib.chariot_sky = function() {
	this.initialize(ss["RoFintro_atlas_1"]);
	this.gotoAndStop(4);
}).prototype = p = new cjs.Sprite();



(lib.CHARIOTLOAD = function() {
	this.initialize(ss["RoFintro_atlas_5"]);
	this.gotoAndStop(3);
}).prototype = p = new cjs.Sprite();



(lib.devil_bg = function() {
	this.initialize(ss["RoFintro_atlas_1"]);
	this.gotoAndStop(5);
}).prototype = p = new cjs.Sprite();



(lib.devil_sea = function() {
	this.initialize(ss["RoFintro_atlas_2"]);
	this.gotoAndStop(0);
}).prototype = p = new cjs.Sprite();



(lib.devil_starback = function() {
	this.initialize(ss["RoFintro_atlas_2"]);
	this.gotoAndStop(1);
}).prototype = p = new cjs.Sprite();



(lib.devil_starfront = function() {
	this.initialize(ss["RoFintro_atlas_2"]);
	this.gotoAndStop(2);
}).prototype = p = new cjs.Sprite();



(lib.devil_starsecond = function() {
	this.initialize(ss["RoFintro_atlas_2"]);
	this.gotoAndStop(3);
}).prototype = p = new cjs.Sprite();



(lib.empress_bg = function() {
	this.initialize(ss["RoFintro_atlas_2"]);
	this.gotoAndStop(4);
}).prototype = p = new cjs.Sprite();



(lib.empress_body = function() {
	this.initialize(ss["RoFintro_atlas_2"]);
	this.gotoAndStop(5);
}).prototype = p = new cjs.Sprite();



(lib.EMPTYLOAD = function() {
	this.initialize(ss["RoFintro_atlas_5"]);
	this.gotoAndStop(4);
}).prototype = p = new cjs.Sprite();



(lib.fold = function() {
	this.initialize(ss["RoFintro_atlas_5"]);
	this.gotoAndStop(5);
}).prototype = p = new cjs.Sprite();



(lib.fold_color = function() {
	this.initialize(ss["RoFintro_atlas_5"]);
	this.gotoAndStop(6);
}).prototype = p = new cjs.Sprite();



(lib.game_bg = function() {
	this.initialize(ss["RoFintro_atlas_4"]);
	this.gotoAndStop(5);
}).prototype = p = new cjs.Sprite();



(lib.load = function() {
	this.initialize(ss["RoFintro_atlas_4"]);
	this.gotoAndStop(6);
}).prototype = p = new cjs.Sprite();



(lib.load_crop = function() {
	this.initialize(ss["RoFintro_atlas_5"]);
	this.gotoAndStop(7);
}).prototype = p = new cjs.Sprite();



(lib.new_game = function() {
	this.initialize(ss["RoFintro_atlas_4"]);
	this.gotoAndStop(7);
}).prototype = p = new cjs.Sprite();



(lib.new_game_crop = function() {
	this.initialize(ss["RoFintro_atlas_5"]);
	this.gotoAndStop(8);
}).prototype = p = new cjs.Sprite();



(lib.NEWGAMEPLUS = function() {
	this.initialize(ss["RoFintro_atlas_5"]);
	this.gotoAndStop(9);
}).prototype = p = new cjs.Sprite();



(lib.NEWGAMEPLUSPLUS = function() {
	this.initialize(ss["RoFintro_atlas_5"]);
	this.gotoAndStop(10);
}).prototype = p = new cjs.Sprite();



(lib.options = function() {
	this.initialize(ss["RoFintro_atlas_4"]);
	this.gotoAndStop(8);
}).prototype = p = new cjs.Sprite();



(lib.options_crop = function() {
	this.initialize(ss["RoFintro_atlas_5"]);
	this.gotoAndStop(11);
}).prototype = p = new cjs.Sprite();



(lib.options_dialogue = function() {
	this.initialize(ss["RoFintro_atlas_4"]);
	this.gotoAndStop(9);
}).prototype = p = new cjs.Sprite();



(lib.p = function() {
	this.initialize(ss["RoFintro_atlas_4"]);
	this.gotoAndStop(10);
}).prototype = p = new cjs.Sprite();



(lib.raise = function() {
	this.initialize(ss["RoFintro_atlas_5"]);
	this.gotoAndStop(12);
}).prototype = p = new cjs.Sprite();



(lib.raise_color = function() {
	this.initialize(ss["RoFintro_atlas_4"]);
	this.gotoAndStop(11);
}).prototype = p = new cjs.Sprite();



(lib.red_noise = function() {
	this.initialize(ss["RoFintro_atlas_4"]);
	this.gotoAndStop(12);
}).prototype = p = new cjs.Sprite();



(lib.title = function() {
	this.initialize(ss["RoFintro_atlas_5"]);
	this.gotoAndStop(13);
}).prototype = p = new cjs.Sprite();



(lib.tower_bg = function() {
	this.initialize(ss["RoFintro_atlas_3"]);
	this.gotoAndStop(3);
}).prototype = p = new cjs.Sprite();



(lib.tower_body = function() {
	this.initialize(ss["RoFintro_atlas_3"]);
	this.gotoAndStop(4);
}).prototype = p = new cjs.Sprite();



(lib.tower_tower = function() {
	this.initialize(ss["RoFintro_atlas_3"]);
	this.gotoAndStop(5);
}).prototype = p = new cjs.Sprite();
// helper functions:

function mc_symbol_clone() {
	var clone = this._cloneProps(new this.constructor(this.mode, this.startPosition, this.loop, this.reversed));
	clone.gotoAndStop(this.currentFrame);
	clone.paused = this.paused;
	clone.framerate = this.framerate;
	return clone;
}

function getMCSymbolPrototype(symbol, nominalBounds, frameBounds) {
	var prototype = cjs.extend(symbol, cjs.MovieClip);
	prototype.clone = mc_symbol_clone;
	prototype.nominalBounds = nominalBounds;
	prototype.frameBounds = frameBounds;
	return prototype;
	}


(lib.Tween43 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.CachedBmp_15();
	this.instance.setTransform(-62.1,-24.65,0.5,0.5);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-62.1,-24.6,124,49.5);


(lib.Tween42 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.CachedBmp_14();
	this.instance.setTransform(-62.1,-24.65,0.5,0.5);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-62.1,-24.6,124,49.5);


(lib.Tween41 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.CachedBmp_13();
	this.instance.setTransform(-337.95,-14.45,0.5,0.5);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-337.9,-14.4,676,29);


(lib.Tween40 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.CachedBmp_12();
	this.instance.setTransform(-337.95,-14.45,0.5,0.5);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-337.9,-14.4,676,29);


(lib.Tween39 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.CachedBmp_11();
	this.instance.setTransform(-418.2,-108.6,0.5,0.5);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-418.2,-108.6,836.5,181);


(lib.Tween38 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.CachedBmp_10();
	this.instance.setTransform(-418.2,-108.6,0.5,0.5);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-418.2,-108.6,836.5,181);


(lib.Tween37 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.CachedBmp_9();
	this.instance.setTransform(-417.95,-95.15,0.5,0.5);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-417.9,-95.1,836,136.5);


(lib.Tween36 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.CachedBmp_8();
	this.instance.setTransform(-417.95,-95.15,0.5,0.5);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-417.9,-95.1,836,136.5);


(lib.Tween29 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.title();
	this.instance.setTransform(-177.5,-94.5);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-177.5,-94.5,355,189);


(lib.Tween28 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.title();
	this.instance.setTransform(-177.5,-94.5);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-177.5,-94.5,355,189);


(lib.Tween27 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.raise_color();
	this.instance.setTransform(-475,-56.5);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-56.5,950,113);


(lib.Tween26 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.raise_color();
	this.instance.setTransform(-475,-56.5);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-56.5,950,113);


(lib.Tween25 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.fold_color();
	this.instance.setTransform(-266,-49);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-266,-49,532,98);


(lib.Tween24 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.fold_color();
	this.instance.setTransform(-266,-49);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-266,-49,532,98);


(lib.Tween22 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.empress_body();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween21 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.empress_body();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween20 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.devil_bg();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween19 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.devil_bg();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween18 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.devil_sea();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween17 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.devil_sea();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween16 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.devil_starback();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween15 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.devil_starback();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween14 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.devil_starsecond();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween13 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.devil_starsecond();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween12 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.devil_starfront();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween11 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.devil_starfront();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween10 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.tower_body();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween9 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.tower_body();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween8 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.tower_tower();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween7 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.tower_tower();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween6 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.tower_bg();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween5 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.tower_bg();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween4 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.chariot_bg();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween3 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.chariot_bg();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween2 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.chariot_body();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Tween1 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.chariot_body();
	this.instance.setTransform(-475,-275);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-475,-275,950,550);


(lib.Symbol3 = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.p();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,350,350);


(lib.RAISE = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.raise();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = getMCSymbolPrototype(lib.RAISE, new cjs.Rectangle(0,0,355,189), null);


(lib.Options = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.options();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = getMCSymbolPrototype(lib.Options, new cjs.Rectangle(0,0,850,450), null);


(lib.option_graphic = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.options_crop();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,173,43);


(lib.option_dia = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.options_dialogue();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,850,450);


(lib.newgameplussymbol = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.NEWGAMEPLUS();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,200,44);


(lib.newgameminusgraphic = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.NEWGAMEPLUSPLUS();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,200,44);


(lib.newgame_graphic = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.new_game_crop();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,173,43);


(lib.newGame = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.new_game();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = getMCSymbolPrototype(lib.newGame, new cjs.Rectangle(0,0,850,450), null);


(lib.LoadGame = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.load();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = getMCSymbolPrototype(lib.LoadGame, new cjs.Rectangle(0,0,850,450), null);


(lib.load_graphic = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.load_crop();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,173,43);


(lib.GameBG = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.game_bg();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = getMCSymbolPrototype(lib.GameBG, new cjs.Rectangle(0,0,850,450), null);


(lib.FOLD = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.fold();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = getMCSymbolPrototype(lib.FOLD, new cjs.Rectangle(0,0,355,189), null);


(lib.FADEOUTGRAPHIC = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.shape = new cjs.Shape();
	this.shape.graphics.f().s("#FFFFFF").ss(1,1,1).p("EhFSgpeMCKlAAAMAAABS9MiKlAAAg");
	this.shape.setTransform(443.475,265.475);

	this.shape_1 = new cjs.Shape();
	this.shape_1.graphics.f("#000000").s().p("EhFSApfMAAAhS9MCKlAAAMAAABS9g");
	this.shape_1.setTransform(443.475,265.475);

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.shape_1},{t:this.shape}]}).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-1,-1,889,533);


(lib.empty_graphic = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.EMPTYLOAD();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,330,108);


(lib.chariotbuttongraphic = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.CHARIOTLOAD();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,330,108);


(lib.blank = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.Bitmap1();

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1));

	this._renderFirstFrame();

}).prototype = getMCSymbolPrototype(lib.blank, new cjs.Rectangle(0,0,850,450), null);


(lib.TowerSlide = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1 (mask)
	var mask = new cjs.Shape();
	mask._off = true;
	mask.graphics.p("EhCZAjKMAAAhGTICgAAMAyyAAAMBPhAAAMAAABGTg");
	mask.setTransform(425,225);

	// Body
	this.instance = new lib.Tween9("synched",0);
	this.instance.setTransform(457,275);

	this.instance_1 = new lib.Tween10("synched",0);
	this.instance_1.setTransform(591,275);

	var maskedShapeInstanceList = [this.instance,this.instance_1];

	for(var shapedInstanceItr = 0; shapedInstanceItr < maskedShapeInstanceList.length; shapedInstanceItr++) {
		maskedShapeInstanceList[shapedInstanceItr].mask = mask;
	}

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance}]}).to({state:[{t:this.instance_1}]},331).wait(2));
	this.timeline.addTween(cjs.Tween.get(this.instance).to({_off:true,x:591},331,cjs.Ease.get(0.5)).wait(2));

	// Tower
	this.instance_2 = new lib.Tween7("synched",0);
	this.instance_2.setTransform(505,239);

	this.instance_3 = new lib.Tween8("synched",0);
	this.instance_3.setTransform(546,224);

	var maskedShapeInstanceList = [this.instance_2,this.instance_3];

	for(var shapedInstanceItr = 0; shapedInstanceItr < maskedShapeInstanceList.length; shapedInstanceItr++) {
		maskedShapeInstanceList[shapedInstanceItr].mask = mask;
	}

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance_2}]}).to({state:[{t:this.instance_3}]},331).wait(2));
	this.timeline.addTween(cjs.Tween.get(this.instance_2).to({_off:true,x:546,y:224},331,cjs.Ease.get(0.5)).wait(2));

	// Sky
	this.instance_4 = new lib.Tween5("synched",0);
	this.instance_4.setTransform(475,275);

	this.instance_5 = new lib.Tween6("synched",0);
	this.instance_5.setTransform(375,275);

	var maskedShapeInstanceList = [this.instance_4,this.instance_5];

	for(var shapedInstanceItr = 0; shapedInstanceItr < maskedShapeInstanceList.length; shapedInstanceItr++) {
		maskedShapeInstanceList[shapedInstanceItr].mask = mask;
	}

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance_4}]}).to({state:[{t:this.instance_5}]},331).wait(2));
	this.timeline.addTween(cjs.Tween.get(this.instance_4).to({_off:true,x:375},331,cjs.Ease.get(0.5)).wait(2));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,-51,850,501);


(lib.StartIntroButton = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.Symbol3("synched",0);
	this.instance.setTransform(40,0,1,1,0,0,0,175,175);
	var instanceFilter_1 = new cjs.ColorFilter(0.9,0.9,0.9,1,0,0,0,0);
	this.instance.filters = [instanceFilter_1];
	this.instance.cache(-2,-2,354,354);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1).to({startPosition:0},0).wait(1));
	this.timeline.addTween(cjs.Tween.get(instanceFilter_1).wait(1).to(new cjs.ColorFilter(0.93,0.93,0.93,1,17.85,17.85,17.85,0), 0).wait(1));

	this.filterCacheList = [];
	this.filterCacheList.push({instance: this.instance, startFrame:1, endFrame:1, x:-2, y:-2, w:354, h:354});
	this.filterCacheList.push({instance: this.instance, startFrame:0, endFrame:0, x:-2, y:-2, w:354, h:354});
	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-135,-175,350,350);


(lib.Options_Button = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.option_graphic("synched",0);
	this.instance.setTransform(86.5,21.5,1,1,0,0,0,86.5,21.5);
	var instanceFilter_1 = new cjs.ColorFilter(0.6,0.6,0.6,1,0,0,0,0);
	this.instance.filters = [instanceFilter_1];
	this.instance.cache(-2,-2,177,47);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1).to({startPosition:0},0).wait(1).to({startPosition:0},0).wait(1).to({startPosition:0},0).wait(1));
	this.timeline.addTween(cjs.Tween.get(instanceFilter_1).wait(1).to(new cjs.ColorFilter(1,1,1,1,0,0,0,0), 0).wait(1).to(new cjs.ColorFilter(0.6,0.6,0.6,1,0,0,0,0), 0).wait(2));

	this.filterCacheList = [];
	this.filterCacheList.push({instance: this.instance, startFrame:1, endFrame:1, x:-2, y:-2, w:177, h:47});
	this.filterCacheList.push({instance: this.instance, startFrame:0, endFrame:0, x:-2, y:-2, w:177, h:47});
	this.filterCacheList.push({instance: this.instance, startFrame:2, endFrame:2, x:-2, y:-2, w:177, h:47});
	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,173,43);


(lib.NEWGAMEPLUSBUTTON = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.newgameplussymbol("synched",0);
	this.instance.setTransform(0,0,1,1,0,0,0,100,22);
	var instanceFilter_1 = new cjs.ColorFilter(0.57,0.57,0.57,1,0,0,0,0);
	this.instance.filters = [instanceFilter_1];
	this.instance.cache(-2,-2,204,48);

	this.instance_1 = new lib.CachedBmp_3();
	this.instance_1.setTransform(-251.7,-89.9,0.5,0.5);

	this.instance_2 = new lib.NEWGAMEPLUS();
	this.instance_2.setTransform(-100,-22);

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance}]}).to({state:[{t:this.instance_2},{t:this.instance_1}]},1).wait(1));
	this.timeline.addTween(cjs.Tween.get(instanceFilter_1).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-251.7,-89.9,503.5,111.9);


(lib.NEWGAMEMINUSBUTTON = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.newgameminusgraphic("synched",0);
	this.instance.setTransform(0,0,1,1,0,0,0,100,22);
	var instanceFilter_1 = new cjs.ColorFilter(0.57,0.57,0.57,1,0,0,0,0);
	this.instance.filters = [instanceFilter_1];
	this.instance.cache(-2,-2,204,48);

	this.instance_1 = new lib.CachedBmp_4();
	this.instance_1.setTransform(-251.7,-89.6,0.5,0.5);

	this.instance_2 = new lib.NEWGAMEPLUSPLUS();
	this.instance_2.setTransform(-100,-22);

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance}]}).to({state:[{t:this.instance_2},{t:this.instance_1}]},1).wait(1));
	this.timeline.addTween(cjs.Tween.get(instanceFilter_1).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-251.7,-89.6,503.5,111.6);


(lib.New_Game_Button = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.newgame_graphic("synched",0);
	this.instance.setTransform(86.5,21.5,1,1,0,0,0,86.5,21.5);
	var instanceFilter_1 = new cjs.ColorFilter(0.57,0.57,0.57,1,0,0,0,0);
	this.instance.filters = [instanceFilter_1];
	this.instance.cache(-2,-2,177,47);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1).to({startPosition:0},0).wait(1).to({startPosition:0},0).wait(1).to({startPosition:0},0).wait(1));
	this.timeline.addTween(cjs.Tween.get(instanceFilter_1).wait(1).to(new cjs.ColorFilter(1,1,1,1,0,0,0,0), 0).wait(1).to(new cjs.ColorFilter(0.57,0.57,0.57,1,0,0,0,0), 0).wait(2));

	this.filterCacheList = [];
	this.filterCacheList.push({instance: this.instance, startFrame:1, endFrame:1, x:-2, y:-2, w:177, h:47});
	this.filterCacheList.push({instance: this.instance, startFrame:0, endFrame:0, x:-2, y:-2, w:177, h:47});
	this.filterCacheList.push({instance: this.instance, startFrame:2, endFrame:2, x:-2, y:-2, w:177, h:47});
	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,173,43);


(lib.Load_Button = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.load_graphic("synched",0);
	this.instance.setTransform(86.5,21.5,1,1,0,0,0,86.5,21.5);
	var instanceFilter_1 = new cjs.ColorFilter(0.57,0.57,0.57,1,0,0,0,0);
	this.instance.filters = [instanceFilter_1];
	this.instance.cache(-2,-2,177,47);

	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1).to({startPosition:0},0).wait(1).to({startPosition:0},0).wait(1).to({startPosition:0},0).wait(1));
	this.timeline.addTween(cjs.Tween.get(instanceFilter_1).wait(1).to(new cjs.ColorFilter(1,1,1,1,0,0,0,0), 0).wait(1).to(new cjs.ColorFilter(0.57,0.57,0.57,1,0,0,0,0), 0).wait(2));

	this.filterCacheList = [];
	this.filterCacheList.push({instance: this.instance, startFrame:1, endFrame:1, x:-2, y:-2, w:177, h:47});
	this.filterCacheList.push({instance: this.instance, startFrame:0, endFrame:0, x:-2, y:-2, w:177, h:47});
	this.filterCacheList.push({instance: this.instance, startFrame:2, endFrame:2, x:-2, y:-2, w:177, h:47});
	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,173,43);


(lib.FLASHBANG = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.blank();
	this.instance.setTransform(425,225,1,1,0,0,0,425,225);
	this.instance.alpha = 0;

	this.timeline.addTween(cjs.Tween.get(this.instance).to({alpha:1},3).wait(2).to({alpha:0},14,cjs.Ease.quadOut).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,850,450);


(lib.EmpressSlide = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1 (mask)
	var mask = new cjs.Shape();
	mask._off = true;
	mask.graphics.p("EhCZAjKMAAAhGTIDIAAMAgqAAAMBhBAAAMAAABGTg");
	mask.setTransform(425,225);

	// Layer_3
	this.instance = new lib.Tween21("synched",0);
	this.instance.setTransform(475,275);

	this.instance_1 = new lib.Tween22("synched",0);
	this.instance_1.setTransform(375,275);

	var maskedShapeInstanceList = [this.instance,this.instance_1];

	for(var shapedInstanceItr = 0; shapedInstanceItr < maskedShapeInstanceList.length; shapedInstanceItr++) {
		maskedShapeInstanceList[shapedInstanceItr].mask = mask;
	}

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance}]}).to({state:[{t:this.instance_1}]},329).wait(1));
	this.timeline.addTween(cjs.Tween.get(this.instance).to({_off:true,x:375},329,cjs.Ease.get(0.51)).wait(1));

	// Layer_2
	this.instance_2 = new lib.empress_bg();

	var maskedShapeInstanceList = [this.instance_2];

	for(var shapedInstanceItr = 0; shapedInstanceItr < maskedShapeInstanceList.length; shapedInstanceItr++) {
		maskedShapeInstanceList[shapedInstanceItr].mask = mask;
	}

	this.timeline.addTween(cjs.Tween.get(this.instance_2).wait(330));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,850,450);


(lib.DevilSlide = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1 (mask)
	var mask = new cjs.Shape();
	mask._off = true;
	mask.graphics.p("EhCZAjKMAAAhGTMCEzAAAMAAABGTg");
	mask.setTransform(425,225);

	// Layer_4
	this.instance = new lib.Tween11("synched",0);
	this.instance.setTransform(389,194);

	this.instance_1 = new lib.Tween12("synched",0);
	this.instance_1.setTransform(362,275);

	var maskedShapeInstanceList = [this.instance,this.instance_1];

	for(var shapedInstanceItr = 0; shapedInstanceItr < maskedShapeInstanceList.length; shapedInstanceItr++) {
		maskedShapeInstanceList[shapedInstanceItr].mask = mask;
	}

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance}]}).to({state:[{t:this.instance_1}]},359).wait(1));
	this.timeline.addTween(cjs.Tween.get(this.instance).to({_off:true,x:362,y:275},359,cjs.Ease.get(0.5)).wait(1));

	// Layer_6
	this.instance_2 = new lib.Tween13("synched",0);
	this.instance_2.setTransform(455,239);

	this.instance_3 = new lib.Tween14("synched",0);
	this.instance_3.setTransform(451,265);

	var maskedShapeInstanceList = [this.instance_2,this.instance_3];

	for(var shapedInstanceItr = 0; shapedInstanceItr < maskedShapeInstanceList.length; shapedInstanceItr++) {
		maskedShapeInstanceList[shapedInstanceItr].mask = mask;
	}

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance_2}]}).to({state:[{t:this.instance_3}]},359).wait(1));
	this.timeline.addTween(cjs.Tween.get(this.instance_2).to({_off:true,x:451,y:265},359,cjs.Ease.get(0.5)).wait(1));

	// Layer_3
	this.instance_4 = new lib.Tween15("synched",0);
	this.instance_4.setTransform(481,262);

	this.instance_5 = new lib.Tween16("synched",0);
	this.instance_5.setTransform(443,264);

	var maskedShapeInstanceList = [this.instance_4,this.instance_5];

	for(var shapedInstanceItr = 0; shapedInstanceItr < maskedShapeInstanceList.length; shapedInstanceItr++) {
		maskedShapeInstanceList[shapedInstanceItr].mask = mask;
	}

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance_4}]}).to({state:[{t:this.instance_5}]},359).wait(1));
	this.timeline.addTween(cjs.Tween.get(this.instance_4).to({_off:true,x:443,y:264},359,cjs.Ease.get(0.5)).wait(1));

	// Layer_5
	this.instance_6 = new lib.Tween17("synched",0);
	this.instance_6.setTransform(475,306);

	this.instance_7 = new lib.Tween18("synched",0);
	this.instance_7.setTransform(435,266);

	var maskedShapeInstanceList = [this.instance_6,this.instance_7];

	for(var shapedInstanceItr = 0; shapedInstanceItr < maskedShapeInstanceList.length; shapedInstanceItr++) {
		maskedShapeInstanceList[shapedInstanceItr].mask = mask;
	}

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance_6}]}).to({state:[{t:this.instance_7}]},359).wait(1));
	this.timeline.addTween(cjs.Tween.get(this.instance_6).to({_off:true,x:435,y:266},359,cjs.Ease.get(0.5)).wait(1));

	// Layer_2
	this.instance_8 = new lib.Tween19("synched",0);
	this.instance_8.setTransform(460,266);

	this.instance_9 = new lib.Tween20("synched",0);
	this.instance_9.setTransform(430,234);

	var maskedShapeInstanceList = [this.instance_8,this.instance_9];

	for(var shapedInstanceItr = 0; shapedInstanceItr < maskedShapeInstanceList.length; shapedInstanceItr++) {
		maskedShapeInstanceList[shapedInstanceItr].mask = mask;
	}

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance_8}]}).to({state:[{t:this.instance_9}]},359).wait(1));
	this.timeline.addTween(cjs.Tween.get(this.instance_8).to({_off:true,x:430,y:234},359,cjs.Ease.get(0.5)).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,850,450);


(lib.ColorLoop = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_4 (mask)
	var mask = new cjs.Shape();
	mask._off = true;
	mask.graphics.p("AUQO3IgEgDIngs3IHWAAICaB3IFTJFIgNB+gAUaOmIG3AAIANhqIgNBqIm3AAInSsYgAWZKVIiQj2Ig+AAIA+AAICQD2gAVlKEIAYAAIh/jUIgUAAgAL5O3IgEgDInfs3IEIAAIESHNID3AAIDUFtgAMDOmIHZAAInZAAInSsYgAC5O3IgDgDInfs3IInAAIADADIHjM3gADDOmIIDAAIoDAAInRsYgAFCKVIiQj2Ig9AAIA9AAICQD2gAEPKEIAYAAIh/jUIgVAAgAldO3IgDgDIngs3IH/AAIC1EzIj2AAIAYAmICkAAICyEzIikAAIBnCugAlSOmIDiAAIjiAAInSsYgAgvL4IilAAIClAAgAiqGfIj3AAID3AAgAx7BbIgfgVQgOgKgHgVIAAAAQgKgUAAgUIAAAAQAAgYAKgRIAAAAQAHgUAOgKIAAAAIAfgVQAlgKAjAKIAAAAIAfAVQARAKADAUIAAAAQAKARAAAYIAAAAQAAAUgKAUIAAAAQgDAVgRAKIAAAAIgfAVIgjAGgAyogBIAHAhIARAYIAcARQAeALAcgLIAAAAIAbgRIARgYIAHghIgHAhIgRAYIgbARQgcALgegLIAAAAIgcgRIgRgYIgHghgAxngcIgDAbIADAbQAHAGAKAAIAAAAIAOgGIAEgbIgEgbIgOgHQgKAAgHAHgAw6gjQAHAHAAAbIAAAAQAAgbgHgHIAAAAQgHgRgVAAIAAAAQgUAAgKARIAAAAIgHAiIAHgiQAKgRAUAAIAAAAQAVAAAHARgAvyBbIAAi7IBBAAIADAYIAVgSQAVgKAUAAIAAAAIAmAHIAHADIgRBBIgHAAIgOgDQgRgHgYAKIAAAAQgOAOgDANIAAAAIAABZgAvhBJIAtAAIAAhNQAKgVARgNIAAAAQgRANgKAVIAAAAIAABNIgtAAgAuYgnQAPgIARAAIAAAAQgRAAgPAIgAtmgtIAHAAIAHgiIgHAiIgHAAIAAAAgAt3gvIgBAAIAAAAIABAAgAshAdIAAg5MAoKAAAIAAA5gA7dAdIAAg5IIJAAIAAA5gADHh/IH7s3IICAAIiXD2Ij2AAIgcApIDOAAIiXD5IjOAAIgYApID3AAIiaD2gADmiQIHZAAICFjUIiFDUInZAAgAJOlkIAshLIDOAAICCjXIiCDXIjOAAgAL8qGIAwhLID3AAICCjUIiCDUIj3AAgAlPh/ICaj2ID2AAIAYgpIj2AAIFIoYIIDAAIiXD2Ij3AAIgcApID3AAIlJIYgAkwiQIHYAAIE0n2Ik0H2InYAAgAh+mvID2AAIj2AAgADmqGIAwhLID2AAICDjUIiDDUIj2AAgApvh/IH7s3IELAAIn6M3gApQiQIDiAAIHmsVInmMVIjiAAgAuPh/ICQjlIgYAAIiMDlIkMAAIH8s3IIrAAIn7M3gAtwiQIDiAAIHnsVInnMVIjiAAgAyQiQIDiAAICQjlIA+AAIg+AAIiQDlIjiAAgAqbpMIBSiFIA+AAIg+AAgAp9pdIAVAAIA+hjIgVAAgA3Lh/IBLihIhjChIkLAAIH7s3IIrAAIlJIYIgpAAIiJEfgA2wiQIDiAAICKkfIApAAIE0n2Ik0H2IgpAAIiKEfIjiAAgA7QiQIDjAAICukcIASAHIgSgHIiuEcIjjAAgAy5qGIAwhLIA+AAIg+AAgAyaqXIAUAAIAcgpIgVAAg");
	mask.setTransform(-161.2517,57.1221);

	// Raise_Loop
	this.instance = new lib.Tween26("synched",0);
	this.instance.setTransform(-7,-7.5);

	this.instance_1 = new lib.Tween27("synched",0);
	this.instance_1.setTransform(-381,-7.5);

	var maskedShapeInstanceList = [this.instance,this.instance_1];

	for(var shapedInstanceItr = 0; shapedInstanceItr < maskedShapeInstanceList.length; shapedInstanceItr++) {
		maskedShapeInstanceList[shapedInstanceItr].mask = mask;
	}

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance}]}).to({state:[{t:this.instance_1}]},29).wait(1));
	this.timeline.addTween(cjs.Tween.get(this.instance).to({_off:true,x:-381},29).wait(1));

	// Fold_Loop
	this.instance_2 = new lib.Tween24("synched",0);
	this.instance_2.setTransform(7,114.5);

	this.instance_3 = new lib.Tween25("synched",0);
	this.instance_3.setTransform(-223,114.5);

	var maskedShapeInstanceList = [this.instance_2,this.instance_3];

	for(var shapedInstanceItr = 0; shapedInstanceItr < maskedShapeInstanceList.length; shapedInstanceItr++) {
		maskedShapeInstanceList[shapedInstanceItr].mask = mask;
	}

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance_2}]}).to({state:[{t:this.instance_3}]},29).wait(1));
	this.timeline.addTween(cjs.Tween.get(this.instance_2).to({_off:true,x:-223},29).wait(1));

	// Layer_3 (mask)
	var mask_1 = new cjs.Shape();
	mask_1._off = true;
	var mask_1_graphics_0 = new cjs.Graphics().p("A7uuwMA3dAAAIAAdhMg3dAAAg");
	var mask_1_graphics_29 = new cjs.Graphics().p("A7uuwMA3dAAAIAAdhMg3dAAAg");

	this.timeline.addTween(cjs.Tween.get(mask_1).to({graphics:mask_1_graphics_0,x:-161.5,y:57.5}).wait(29).to({graphics:mask_1_graphics_29,x:-161.5,y:57.5}).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-338.8,-38,355.1,190.3);


(lib.ChariotSlide = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// MASK (mask)
	var mask = new cjs.Shape();
	mask._off = true;
	mask.graphics.p("EhCZAjKMAAAhGTMCEzAAAMAAABGTg");
	mask.setTransform(425,225);

	// body
	this.instance = new lib.Tween1("synched",0);
	this.instance.setTransform(475,275);

	this.instance_1 = new lib.Tween2("synched",0);
	this.instance_1.setTransform(378,213);

	var maskedShapeInstanceList = [this.instance,this.instance_1];

	for(var shapedInstanceItr = 0; shapedInstanceItr < maskedShapeInstanceList.length; shapedInstanceItr++) {
		maskedShapeInstanceList[shapedInstanceItr].mask = mask;
	}

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance}]}).to({state:[{t:this.instance_1}]},359).wait(1));
	this.timeline.addTween(cjs.Tween.get(this.instance).to({_off:true,x:378,y:213},359,cjs.Ease.quadOut).wait(1));

	// bg
	this.instance_2 = new lib.Tween3("synched",0);
	this.instance_2.setTransform(429,187);

	this.instance_3 = new lib.Tween4("synched",0);
	this.instance_3.setTransform(375,175);

	var maskedShapeInstanceList = [this.instance_2,this.instance_3];

	for(var shapedInstanceItr = 0; shapedInstanceItr < maskedShapeInstanceList.length; shapedInstanceItr++) {
		maskedShapeInstanceList[shapedInstanceItr].mask = mask;
	}

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance_2}]}).to({state:[{t:this.instance_3}]},359).wait(1));
	this.timeline.addTween(cjs.Tween.get(this.instance_2).to({_off:true,x:375,y:175},359,cjs.Ease.quadOut).wait(1));

	// sky
	this.instance_4 = new lib.chariot_sky();
	this.instance_4.setTransform(-53,-37);

	var maskedShapeInstanceList = [this.instance_4];

	for(var shapedInstanceItr = 0; shapedInstanceItr < maskedShapeInstanceList.length; shapedInstanceItr++) {
		maskedShapeInstanceList[shapedInstanceItr].mask = mask;
	}

	this.timeline.addTween(cjs.Tween.get(this.instance_4).wait(360));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(0,0,850,450);


(lib.Btn_LOAD_CHAR = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.chariotbuttongraphic("synched",0);
	this.instance.setTransform(0,0,1,1,0,0,0,165,54);
	var instanceFilter_1 = new cjs.ColorFilter(0.7,0.7,0.7,1,0,0,0,0);
	this.instance.filters = [instanceFilter_1];
	this.instance.cache(-2,-2,334,112);

	this.instance_1 = new lib.CHARIOTLOAD();
	this.instance_1.setTransform(-165,-54);

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance}]}).to({state:[{t:this.instance_1}]},1).to({state:[{t:this.instance_1}]},1).to({state:[{t:this.instance_1}]},1).wait(1));
	this.timeline.addTween(cjs.Tween.get(instanceFilter_1).wait(3));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-165,-54,330,108);


(lib.BTN_EMPTY = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	// Layer_1
	this.instance = new lib.empty_graphic("synched",0);
	this.instance.setTransform(0,0,1,1,0,0,0,165,54);
	var instanceFilter_1 = new cjs.ColorFilter(0.7,0.7,0.7,1,0,0,0,0);
	this.instance.filters = [instanceFilter_1];
	this.instance.cache(-2,-2,334,112);

	this.instance_1 = new lib.EMPTYLOAD();
	this.instance_1.setTransform(-165,-54);

	this.timeline.addTween(cjs.Tween.get({}).to({state:[{t:this.instance}]}).to({state:[{t:this.instance_1}]},1).wait(1));
	this.timeline.addTween(cjs.Tween.get(instanceFilter_1).wait(1));

	this._renderFirstFrame();

}).prototype = p = new cjs.MovieClip();
p.nominalBounds = new cjs.Rectangle(-165,-54,330,108);


// stage content:
(lib.RoFintro = function(mode,startPosition,loop,reversed) {
if (loop == null) { loop = true; }
if (reversed == null) { reversed = false; }
	var props = new Object();
	props.mode = mode;
	props.startPosition = startPosition;
	props.labels = {btn_newGamePlus:1373,start:1,baseMenuStart:1172,baseMenuEnd:1177,OptionSelected:1178,OptionSelectedEnd:1237,LoadSeleccted:1242,LoadOptionsSet:1271,LoadOptionsEnd:1273,TurnBack:1274,TurnBackEnd:1359,NewSelected:1360,NewGamePlusReady:1375,NewGamePlusEnd:1379,NewPlusSelected:1380,NewMinusReady:1396,NewMinusEnd:1398,fart:1399,letusbegin:1435,"letusbegin":1642};
	props.loop = loop;
	props.reversed = reversed;
	cjs.MovieClip.apply(this,[props]);

	this.actionFrames = [0,1,1011,1177,1237,1269,1273,1359,1373,1379,1394,1398,1999];
	this.streamSoundSymbolsList[1] = [{id:"loadbearingwasp",startFrame:1,endFrame:2001,loop:6,offset:0}];
	// timeline functions:
	this.frame_0 = function() {
		this.clearAllSoundStreams();
		 
		this.btn_startIntro.cursor = "pointer"
		
		this.btn_startIntro.addEventListener("click", () => {
				console.log("waspsss gooooo")
				this.gotoAndPlay("start")
			})
		this.stop()
	}
	this.frame_1 = function() {
		var soundInstance = playSound("loadbearingwasp",5);
		this.InsertIntoSoundStreamData(soundInstance,1,2001,6);
		playSound("rofintroedited2");
		//this.gotoAndPlay(900)
	}
	this.frame_1011 = function() {
		this.newBtn.cursor = "pointer"
		
		console.log("pleasetellme you can read this")
		
		this.newBtn.addEventListener("click", () => {
				console.log("New Game")
				this.gotoAndPlay("NewSelected")
			})
		this.loadBtn.cursor = "pointer"
		
		this.loadBtn.addEventListener("click", () => {
				console.log("New Game")
				this.gotoAndPlay("LoadSeleccted")
			})
		this.optionBtn.cursor = "pointer"
		
		this.optionBtn.addEventListener("click", () => {
				console.log("option")
				this.gotoAndPlay("OptionSelected")
			})
	}
	this.frame_1177 = function() {
		this.gotoAndPlay("baseMenuStart")
	}
	this.frame_1237 = function() {
		this.gotoAndPlay("baseMenuStart")
	}
	this.frame_1269 = function() {
		this.Btn_FUCKDIE.cursor = "pointer"
		
		console.log("pleasetellme you can read this")
		
		this.Btn_FUCKDIE.addEventListener("click", () => {
				console.log("New Game")
				this.gotoAndPlay("TurnBack")
			})
	}
	this.frame_1273 = function() {
		this.gotoAndPlay("LoadOptionsSet")
	}
	this.frame_1359 = function() {
		this.gotoAndPlay("baseMenuStart")
	}
	this.frame_1373 = function() {
		this.btn_newGamePlus.cursor = "pointer"
		
		this.btn_newGamePlus.addEventListener("click", () => {
				console.log("almost there")
				this.gotoAndPlay("NewPlusSelected")
			})
	}
	this.frame_1379 = function() {
		this.gotoAndPlay("NewGamePlusReady")
	}
	this.frame_1394 = function() {
		this.btn_newGameMinus.cursor = "pointer"
		
		this.btn_newGameMinus.addEventListener("click", () => {
				console.log("mmmmm letuce")
				this.gotoAndPlay("fart")
			})
	}
	this.frame_1398 = function() {
		this.gotoAndPlay("NewMinusReady")
	}
	this.frame_1999 = function() {
		this.gotoAndPlay(1995)
	}

	// actions tween:
	this.timeline.addTween(cjs.Tween.get(this).call(this.frame_0).wait(1).call(this.frame_1).wait(1010).call(this.frame_1011).wait(166).call(this.frame_1177).wait(60).call(this.frame_1237).wait(32).call(this.frame_1269).wait(4).call(this.frame_1273).wait(86).call(this.frame_1359).wait(14).call(this.frame_1373).wait(6).call(this.frame_1379).wait(15).call(this.frame_1394).wait(4).call(this.frame_1398).wait(601).call(this.frame_1999).wait(2));

	// Arrow
	this.instance = new lib.Tween42("synched",0);
	this.instance.setTransform(425,375);
	this.instance.alpha = 0;
	this.instance._off = true;

	this.instance_1 = new lib.Tween43("synched",0);
	this.instance_1.setTransform(425,375);

	this.timeline.addTween(cjs.Tween.get({}).to({state:[]}).to({state:[{t:this.instance}]},1976).to({state:[{t:this.instance_1}]},15).to({state:[]},8).to({state:[]},1).wait(1));
	this.timeline.addTween(cjs.Tween.get(this.instance).wait(1976).to({_off:false},0).to({_off:true,alpha:1},15).wait(10));

	// dealerlol3
	this.instance_2 = new lib.Tween40("synched",0);
	this.instance_2.setTransform(425,310);
	this.instance_2.alpha = 0;
	this.instance_2._off = true;

	this.instance_3 = new lib.Tween41("synched",0);
	this.instance_3.setTransform(425,310);

	this.timeline.addTween(cjs.Tween.get({}).to({state:[]}).to({state:[{t:this.instance_2}]},1892).to({state:[{t:this.instance_3}]},15).to({state:[]},92).to({state:[]},1).wait(1));
	this.timeline.addTween(cjs.Tween.get(this.instance_2).wait(1892).to({_off:false},0).to({_off:true,alpha:1},15).wait(94));

	// dealerlol2
	this.instance_4 = new lib.Tween38("synched",0);
	this.instance_4.setTransform(424.95,240,0.9564,1);
	this.instance_4.alpha = 0;
	this.instance_4._off = true;

	this.instance_5 = new lib.Tween39("synched",0);
	this.instance_5.setTransform(424.95,240,0.9564,1);

	this.timeline.addTween(cjs.Tween.get({}).to({state:[]}).to({state:[{t:this.instance_4}]},1677).to({state:[{t:this.instance_5}]},15).to({state:[]},307).to({state:[]},1).wait(1));
	this.timeline.addTween(cjs.Tween.get(this.instance_4).wait(1677).to({_off:false},0).to({_off:true,alpha:1},15).wait(309));

	// dealerlol_1
	this.instance_6 = new lib.Tween36("synched",0);
	this.instance_6.setTransform(424.95,100,0.957,1);
	this.instance_6.alpha = 0;
	this.instance_6._off = true;

	this.instance_7 = new lib.Tween37("synched",0);
	this.instance_7.setTransform(424.95,100,0.957,1);

	this.timeline.addTween(cjs.Tween.get({}).to({state:[]}).to({state:[{t:this.instance_6}]},1434).to({state:[{t:this.instance_7}]},15).to({state:[]},550).to({state:[]},1).wait(1));
	this.timeline.addTween(cjs.Tween.get(this.instance_6).wait(1434).to({_off:false},0).to({_off:true,alpha:1},15).wait(552));

	// Fadeout
	this.instance_8 = new lib.FADEOUTGRAPHIC("synched",0);
	this.instance_8.setTransform(423.45,245.45,1,1,0,0,0,443.4,265.4);
	this.instance_8.alpha = 0;
	this.instance_8._off = true;

	this.timeline.addTween(cjs.Tween.get(this.instance_8).wait(1398).to({_off:false},0).to({alpha:1},36).to({_off:true},566).wait(1));

	// NEWGAMEMINUS
	this.instance_9 = new lib.NEWGAMEMINUSBUTTON();
	this.instance_9.setTransform(525.4,366.75,1,0.0227,0,0,0,100.4,28.6);
	this.instance_9._off = true;
	new cjs.ButtonHelper(this.instance_9, 0, 1, 1);

	this.btn_newGameMinus = new lib.NEWGAMEMINUSBUTTON();
	this.btn_newGameMinus.name = "btn_newGameMinus";
	this.btn_newGameMinus.setTransform(525.4,389.65,1,0.9102,0,0,0,100.4,24.9);
	new cjs.ButtonHelper(this.btn_newGameMinus, 0, 1, 1);

	this.timeline.addTween(cjs.Tween.get({}).to({state:[]}).to({state:[{t:this.instance_9}]},1386).to({state:[{t:this.btn_newGameMinus}]},8).to({state:[]},40).to({state:[]},219).wait(348));
	this.timeline.addTween(cjs.Tween.get(this.instance_9).wait(1386).to({_off:false},0).to({_off:true,regY:24.9,scaleY:0.9102,y:389.65},8).wait(607));
	this.instance_9.addEventListener("tick", AdobeAn.handleFilterCache);
	this.btn_newGameMinus.addEventListener("tick", AdobeAn.handleFilterCache);

	// NEWGAMEPLUS
	this.instance_10 = new lib.NEWGAMEPLUSBUTTON();
	this.instance_10.setTransform(960,367);
	this.instance_10._off = true;
	new cjs.ButtonHelper(this.instance_10, 0, 1, 1);

	this.btn_newGamePlus = new lib.NEWGAMEPLUSBUTTON();
	this.btn_newGamePlus.name = "btn_newGamePlus";
	this.btn_newGamePlus.setTransform(425,367);
	this.btn_newGamePlus._off = true;
	new cjs.ButtonHelper(this.btn_newGamePlus, 0, 1, 1);

	this.timeline.addTween(cjs.Tween.get(this.instance_10).wait(1359).to({_off:false},0).to({_off:true,x:425},14).wait(628));
	this.timeline.addTween(cjs.Tween.get(this.btn_newGamePlus).wait(1359).to({_off:false},14).wait(6).to({regY:4.4,scaleY:0.0227,y:365.85},7).to({_off:true},1).wait(614));
	this.instance_10.addEventListener("tick", AdobeAn.handleFilterCache);
	this.btn_newGamePlus.addEventListener("tick", AdobeAn.handleFilterCache);

	// ExtraText
	this.instance_11 = new lib.CachedBmp_1();
	this.instance_11.setTransform(195,271,0.5,0.5);
	this.instance_11._off = true;

	this.timeline.addTween(cjs.Tween.get(this.instance_11).wait(1309).to({_off:false},0).to({_off:true},49).wait(643));

	// WARNING_TEXT
	this.instance_12 = new lib.CachedBmp_2();
	this.instance_12.setTransform(64,184,0.5,0.5);
	this.instance_12._off = true;

	this.timeline.addTween(cjs.Tween.get(this.instance_12).wait(1273).to({_off:false},0).to({_off:true},85).wait(643));

	// SCARY_RED
	this.instance_13 = new lib.red_noise();
	this.instance_13._off = true;

	this.timeline.addTween(cjs.Tween.get(this.instance_13).wait(1273).to({_off:false},0).to({_off:true},85).wait(643));

	// LOAD_CHAR
	this.instance_14 = new lib.Btn_LOAD_CHAR();
	this.instance_14.setTransform(1025,126);
	this.instance_14._off = true;
	new cjs.ButtonHelper(this.instance_14, 0, 1, 2, false, new lib.Btn_LOAD_CHAR(), 3);

	this.Btn_FUCKDIE = new lib.Btn_LOAD_CHAR();
	this.Btn_FUCKDIE.name = "Btn_FUCKDIE";
	this.Btn_FUCKDIE.setTransform(425,126);
	new cjs.ButtonHelper(this.Btn_FUCKDIE, 0, 1, 2, false, new lib.Btn_LOAD_CHAR(), 3);

	this.timeline.addTween(cjs.Tween.get({}).to({state:[]}).to({state:[{t:this.instance_14}]},1255).to({state:[{t:this.Btn_FUCKDIE}]},14).to({state:[]},4).to({state:[]},353).wait(375));
	this.timeline.addTween(cjs.Tween.get(this.instance_14).wait(1255).to({_off:false},0).to({_off:true,x:425},14).wait(732));
	this.instance_14.addEventListener("tick", AdobeAn.handleFilterCache);
	this.Btn_FUCKDIE.addEventListener("tick", AdobeAn.handleFilterCache);

	// EMPTY1
	this.instance_15 = new lib.BTN_EMPTY();
	this.instance_15.setTransform(1025,245);
	this.instance_15._off = true;
	new cjs.ButtonHelper(this.instance_15, 0, 1, 1);

	this.timeline.addTween(cjs.Tween.get(this.instance_15).wait(1255).to({_off:false},0).to({x:425},14).to({_off:true},4).wait(728));
	this.instance_15.addEventListener("tick", AdobeAn.handleFilterCache);

	// EMPTY2
	this.instance_16 = new lib.BTN_EMPTY();
	this.instance_16.setTransform(1025,363);
	this.instance_16._off = true;
	new cjs.ButtonHelper(this.instance_16, 0, 1, 1);

	this.timeline.addTween(cjs.Tween.get(this.instance_16).wait(1255).to({_off:false},0).to({x:425},14).to({_off:true},4).wait(728));
	this.instance_16.addEventListener("tick", AdobeAn.handleFilterCache);

	// OptionsSub
	this.instance_17 = new lib.option_dia("synched",0);
	this.instance_17.setTransform(425,225,1,1,0,0,0,425,225);
	this.instance_17.alpha = 0;
	this.instance_17._off = true;

	this.timeline.addTween(cjs.Tween.get(this.instance_17).wait(1177).to({_off:false},0).to({alpha:1},11).wait(36).to({startPosition:0},0).to({alpha:0},13).to({_off:true},4).wait(760));

	// newGame
	this.newBtn = new lib.New_Game_Button();
	this.newBtn.name = "newBtn";
	this.newBtn.setTransform(352.5,260.5,1,1,0,0,0,86.5,21.5);
	this.newBtn._off = true;
	new cjs.ButtonHelper(this.newBtn, 0, 1, 2, false, new lib.New_Game_Button(), 3);

	this.timeline.addTween(cjs.Tween.get(this.newBtn).wait(1011).to({_off:false},0).to({_off:true},167).wait(823));
	this.newBtn.addEventListener("tick", AdobeAn.handleFilterCache);

	// load_idn
	this.loadBtn = new lib.Load_Button();
	this.loadBtn.name = "loadBtn";
	this.loadBtn.setTransform(416.5,313.5,1,1,0,0,0,86.5,21.5);
	this.loadBtn._off = true;
	new cjs.ButtonHelper(this.loadBtn, 0, 1, 2, false, new lib.Load_Button(), 3);

	this.timeline.addTween(cjs.Tween.get(this.loadBtn).wait(1011).to({_off:false},0).to({_off:true},167).wait(823));
	this.loadBtn.addEventListener("tick", AdobeAn.handleFilterCache);

	// options
	this.optionBtn = new lib.Options_Button();
	this.optionBtn.name = "optionBtn";
	this.optionBtn.setTransform(496.5,367.5,1,1,0,0,0,86.5,21.5);
	this.optionBtn._off = true;
	new cjs.ButtonHelper(this.optionBtn, 0, 1, 2, false, new lib.Options_Button(), 3);

	this.timeline.addTween(cjs.Tween.get(this.optionBtn).wait(1011).to({_off:false},0).to({_off:true},167).wait(823));
	this.optionBtn.addEventListener("tick", AdobeAn.handleFilterCache);

	// newGame_slide
	this.instance_18 = new lib.newGame();
	this.instance_18.setTransform(1025,225,1,1,0,0,0,425,225);
	this.instance_18._off = true;
	var instance_18Filter_1 = new cjs.ColorFilter(1,1,1,1,0,0,0,0);
	this.instance_18.filters = [instance_18Filter_1];
	this.instance_18.cache(-2,-2,854,454);

	this.timeline.addTween(cjs.Tween.get(this.instance_18).wait(986).to({_off:false},0).to({x:425},13).wait(11).to({_off:true},1).wait(167).to({_off:false},0).wait(64).to({x:-174},13).to({_off:true},1).wait(104).to({_off:false,x:425},0).to({x:-182},14).to({_off:true},285).wait(342));
	this.timeline.addTween(cjs.Tween.get(instance_18Filter_1).wait(986).to(new cjs.ColorFilter(1,1,1,1,0,0,0,0), 13).wait(178).to(new cjs.ColorFilter(0.57,0.57,0.57,1,0,0,0,0), 0).wait(181).to(new cjs.ColorFilter(1,1,1,1,0,0,0,0), 0).wait(356));

	// loadGame_slide
	this.instance_19 = new lib.LoadGame();
	this.instance_19.setTransform(1025,225,1,1,0,0,0,425,225);
	this.instance_19._off = true;
	var instance_19Filter_2 = new cjs.ColorFilter(1,1,1,1,0,0,0,0);
	this.instance_19.filters = [instance_19Filter_2];
	this.instance_19.cache(-2,-2,854,454);

	this.timeline.addTween(cjs.Tween.get(this.instance_19).wait(991).to({_off:false},0).to({x:425},13).wait(6).to({_off:true},1).wait(167).to({_off:false},0).wait(67).to({y:-56},10).to({_off:true},18).wait(87).to({_off:false,y:225},0).to({x:-182},14).to({_off:true},285).wait(342));
	this.timeline.addTween(cjs.Tween.get(instance_19Filter_2).wait(991).to(new cjs.ColorFilter(1,1,1,1,0,0,0,0), 13).wait(173).to(new cjs.ColorFilter(0.57,0.57,0.57,1,0,0,0,0), 0).wait(64).to(new cjs.ColorFilter(1,1,1,1,0,0,0,0), 0).wait(3).to(new cjs.ColorFilter(1,1,1,1,0,0,0,0), 10).wait(87).to(new cjs.ColorFilter(0.57,0.57,0.57,1,0,0,0,0), 0).wait(356));

	// options_slide
	this.instance_20 = new lib.Options();
	this.instance_20.setTransform(1025,225,1,1,0,0,0,425,225);
	this.instance_20._off = true;
	var instance_20Filter_3 = new cjs.ColorFilter(1,1,1,1,0,0,0,0);
	this.instance_20.filters = [instance_20Filter_3];
	this.instance_20.cache(-2,-2,854,454);

	this.timeline.addTween(cjs.Tween.get(this.instance_20).wait(996).to({_off:false},0).to({x:425},13).wait(1).to({_off:true},1).wait(167).to({_off:false},0).wait(64).to({x:-173},13).to({_off:true},1).wait(104).to({_off:false,x:425},0).to({x:-182},14).to({_off:true},285).wait(342));
	this.timeline.addTween(cjs.Tween.get(instance_20Filter_3).wait(996).to(new cjs.ColorFilter(1,1,1,1,0,0,0,0), 13).wait(168).to(new cjs.ColorFilter(1,1,1,1,0,0,0,0), 0).wait(64).to(new cjs.ColorFilter(0.57,0.57,0.57,1,0,0,0,0), 0).wait(117).to(new cjs.ColorFilter(0.57,0.57,0.57,1,0,0,0,0), 0).wait(356));

	// tran1
	this.instance_21 = new lib.FLASHBANG();
	this.instance_21.setTransform(425.1,225.05,1,1,0,0,0,425,225);
	this.instance_21._off = true;

	this.timeline.addTween(cjs.Tween.get(this.instance_21).wait(926).to({_off:false},0).to({_off:true},11).wait(221).to({_off:false},0).to({_off:true},14).wait(829));

	// TitleColor
	this.instance_22 = new lib.ColorLoop();
	this.instance_22.setTransform(578.25,108.75,1,1,0,0,0,-7,49.8);
	this.instance_22.alpha = 0;
	this.instance_22._off = true;

	this.timeline.addTween(cjs.Tween.get(this.instance_22).wait(1360).to({_off:false},0).to({alpha:0.8008},21).to({_off:true},262).wait(358));

	// Title
	this.instance_23 = new lib.title();
	this.instance_23.setTransform(247,130);

	this.instance_24 = new lib.Tween28("synched",0);
	this.instance_24.setTransform(424.5,224.5);
	this.instance_24._off = true;

	this.instance_25 = new lib.Tween29("synched",0);
	this.instance_25.setTransform(424.5,116.5);
	this.instance_25._off = true;

	this.timeline.addTween(cjs.Tween.get({}).to({state:[]}).to({state:[{t:this.instance_23}]},929).to({state:[{t:this.instance_24}]},37).to({state:[{t:this.instance_25}]},19).to({state:[{t:this.instance_25}]},257).to({state:[{t:this.instance_25}]},13).to({state:[{t:this.instance_25}]},77).to({state:[{t:this.instance_25}]},28).to({state:[{t:this.instance_25}]},284).to({state:[]},1).wait(356));
	this.timeline.addTween(cjs.Tween.get(this.instance_24).wait(966).to({_off:false},0).to({_off:true,y:116.5},19).wait(1016));
	this.timeline.addTween(cjs.Tween.get(this.instance_25).wait(966).to({_off:false},19).wait(257).to({startPosition:0},0).to({y:-108},13).wait(77).to({startPosition:0},0).wait(28).to({y:116.5},0).wait(284).to({startPosition:0},0).to({_off:true},1).wait(356));

	// Fold
	this.instance_26 = new lib.FOLD();
	this.instance_26.setTransform(1029,224.5,1,1,0,0,0,177.5,94.5);
	this.instance_26._off = true;

	this.timeline.addTween(cjs.Tween.get(this.instance_26).wait(920).to({_off:false},0).to({x:424.5},9).to({_off:true},1).wait(1071));

	// Raise
	this.instance_27 = new lib.RAISE();
	this.instance_27.setTransform(-180,224.5,1,1,0,0,0,177.5,94.5);
	this.instance_27._off = true;

	this.timeline.addTween(cjs.Tween.get(this.instance_27).wait(920).to({_off:false},0).to({x:424.5},9).to({_off:true},1).wait(1071));

	// GameBG
	this.instance_28 = new lib.GameBG();
	this.instance_28.setTransform(425,225,1,1,0,0,0,425,225);
	this.instance_28.alpha = 0;
	this.instance_28._off = true;

	this.timeline.addTween(cjs.Tween.get(this.instance_28).wait(901).to({_off:false},0).to({alpha:1},30).wait(401).to({_off:true},311).wait(358));

	// Empress_Slide
	this.instance_29 = new lib.EmpressSlide();
	this.instance_29.setTransform(1031.5,272.8,1,1,0,0,0,181.5,272.8);
	this.instance_29._off = true;

	this.timeline.addTween(cjs.Tween.get(this.instance_29).wait(698).to({_off:false},0).to({x:181.5},91).wait(86).to({y:272.85},0).to({alpha:0},27).to({_off:true},431).wait(668));

	// Devil_slide
	this.instance_30 = new lib.DevilSlide();
	this.instance_30.setTransform(1289,139.5,1,1,0,0,0,439,139.5);
	this.instance_30._off = true;

	this.timeline.addTween(cjs.Tween.get(this.instance_30).wait(466).to({_off:false},0).to({x:439},88).to({_off:true},239).wait(1208));

	// Tower_slide
	this.instance_31 = new lib.TowerSlide();
	this.instance_31.setTransform(1138,22,1,1,0,0,0,288,22);
	this.instance_31._off = true;

	this.timeline.addTween(cjs.Tween.get(this.instance_31).wait(233).to({_off:false},0).to({x:288},88).to({_off:true},240).wait(1440));

	// Char_Slide
	this.instance_32 = new lib.ChariotSlide();
	this.instance_32.setTransform(1302,256.5,1,1,0,0,0,452,256.5);
	this.instance_32._off = true;

	this.timeline.addTween(cjs.Tween.get(this.instance_32).wait(1).to({_off:false},0).to({x:452},88).to({_off:true},239).wait(1673));

	// Layer_17
	this.btn_startIntro = new lib.StartIntroButton();
	this.btn_startIntro.name = "btn_startIntro";
	this.btn_startIntro.setTransform(485.5,320.6,0.48,0.48,0,0,0,166,199.2);
	new cjs.ButtonHelper(this.btn_startIntro, 0, 1, 1);

	this.timeline.addTween(cjs.Tween.get(this.btn_startIntro).to({_off:true},1).wait(2000));
	this.btn_startIntro.addEventListener("tick", AdobeAn.handleFilterCache);

	// logic
	this.shape = new cjs.Shape();
	this.shape.graphics.f("#000000").s().p("EhCZAjKMAAAhGTMCEzAAAMAAABGTg");
	this.shape.setTransform(425.1,225.05);
	this.shape._off = true;

	this.timeline.addTween(cjs.Tween.get(this.shape).wait(1).to({_off:false},0).wait(1434).to({_off:true},207).wait(359));

	this.filterCacheList = [];
	this.filterCacheList.push({instance: this.instance_18, startFrame:986, endFrame:986, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_18, startFrame:987, endFrame:999, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_18, startFrame:1010, endFrame:1010, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_18, startFrame:1178, endFrame:1178, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_18, startFrame:1360, endFrame:1360, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_19, startFrame:991, endFrame:991, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_19, startFrame:992, endFrame:1004, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_19, startFrame:1010, endFrame:1010, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_19, startFrame:1178, endFrame:1178, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_19, startFrame:1242, endFrame:1242, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_19, startFrame:1245, endFrame:1245, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_19, startFrame:1246, endFrame:1255, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_19, startFrame:1360, endFrame:1360, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_20, startFrame:996, endFrame:996, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_20, startFrame:997, endFrame:1009, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_20, startFrame:1010, endFrame:1010, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_20, startFrame:1178, endFrame:1178, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_20, startFrame:1242, endFrame:1242, x:-2, y:-2, w:854, h:454});
	this.filterCacheList.push({instance: this.instance_20, startFrame:1360, endFrame:1360, x:-2, y:-2, w:854, h:454});
	this._renderFirstFrame();

}).prototype = p = new lib.AnMovieClip();
p.nominalBounds = new cjs.Rectangle(-182,-56,2012,637);
// library properties:
lib.properties = {
	id: '053D1121687D924297725B201960A565',
	width: 850,
	height: 450,
	fps: 30,
	color: "#000000",
	opacity: 1.00,
	manifest: [
		{src:"images/RoFintro_atlas_1.png", id:"RoFintro_atlas_1"},
		{src:"images/RoFintro_atlas_2.png", id:"RoFintro_atlas_2"},
		{src:"images/RoFintro_atlas_3.png", id:"RoFintro_atlas_3"},
		{src:"images/RoFintro_atlas_4.png", id:"RoFintro_atlas_4"},
		{src:"images/RoFintro_atlas_5.png", id:"RoFintro_atlas_5"},
		{src:"sounds/DealerBAD.mp3", id:"DealerBAD"},
		{src:"sounds/dealerSuggest.mp3", id:"dealerSuggest"},
		{src:"sounds/loadbearingwasp.mp3", id:"loadbearingwasp"},
		{src:"sounds/rofintroedited2.mp3", id:"rofintroedited2"}
	],
	preloads: []
};



// bootstrap callback support:

(lib.Stage = function(canvas) {
	createjs.Stage.call(this, canvas);
}).prototype = p = new createjs.Stage();

p.setAutoPlay = function(autoPlay) {
	this.tickEnabled = autoPlay;
}
p.play = function() { this.tickEnabled = true; this.getChildAt(0).gotoAndPlay(this.getTimelinePosition()) }
p.stop = function(ms) { if(ms) this.seek(ms); this.tickEnabled = false; }
p.seek = function(ms) { this.tickEnabled = true; this.getChildAt(0).gotoAndStop(lib.properties.fps * ms / 1000); }
p.getDuration = function() { return this.getChildAt(0).totalFrames / lib.properties.fps * 1000; }

p.getTimelinePosition = function() { return this.getChildAt(0).currentFrame / lib.properties.fps * 1000; }

an.bootcompsLoaded = an.bootcompsLoaded || [];
if(!an.bootstrapListeners) {
	an.bootstrapListeners=[];
}

an.bootstrapCallback=function(fnCallback) {
	an.bootstrapListeners.push(fnCallback);
	if(an.bootcompsLoaded.length > 0) {
		for(var i=0; i<an.bootcompsLoaded.length; ++i) {
			fnCallback(an.bootcompsLoaded[i]);
		}
	}
};

an.compositions = an.compositions || {};
an.compositions['053D1121687D924297725B201960A565'] = {
	getStage: function() { return exportRoot.stage; },
	getLibrary: function() { return lib; },
	getSpriteSheet: function() { return ss; },
	getImages: function() { return img; }
};

an.compositionLoaded = function(id) {
	an.bootcompsLoaded.push(id);
	for(var j=0; j<an.bootstrapListeners.length; j++) {
		an.bootstrapListeners[j](id);
	}
}

an.getComposition = function(id) {
	return an.compositions[id];
}


an.makeResponsive = function(isResp, respDim, isScale, scaleType, domContainers) {		
	var lastW, lastH, lastS=1;		
	window.addEventListener('resize', resizeCanvas);		
	resizeCanvas();		
	function resizeCanvas() {			
		var w = lib.properties.width, h = lib.properties.height;			
		var iw = window.innerWidth, ih=window.innerHeight;			
		var pRatio = window.devicePixelRatio || 1, xRatio=iw/w, yRatio=ih/h, sRatio=1;			
		if(isResp) {                
			if((respDim=='width'&&lastW==iw) || (respDim=='height'&&lastH==ih)) {                    
				sRatio = lastS;                
			}				
			else if(!isScale) {					
				if(iw<w || ih<h)						
					sRatio = Math.min(xRatio, yRatio);				
			}				
			else if(scaleType==1) {					
				sRatio = Math.min(xRatio, yRatio);				
			}				
			else if(scaleType==2) {					
				sRatio = Math.max(xRatio, yRatio);				
			}			
		}
		domContainers[0].width = w * pRatio * sRatio;			
		domContainers[0].height = h * pRatio * sRatio;
		domContainers.forEach(function(container) {				
			container.style.width = w * sRatio + 'px';				
			container.style.height = h * sRatio + 'px';			
		});
		stage.scaleX = pRatio*sRatio;			
		stage.scaleY = pRatio*sRatio;
		lastW = iw; lastH = ih; lastS = sRatio;            
		stage.tickOnUpdate = false;            
		stage.update();            
		stage.tickOnUpdate = true;		
	}
}
an.handleSoundStreamOnTick = function(event) {
	if(!event.paused){
		var stageChild = stage.getChildAt(0);
		if(!stageChild.paused || stageChild.ignorePause){
			stageChild.syncStreamSounds();
		}
	}
}
an.handleFilterCache = function(event) {
	if(!event.paused){
		var target = event.target;
		if(target){
			if(target.filterCacheList){
				for(var index = 0; index < target.filterCacheList.length ; index++){
					var cacheInst = target.filterCacheList[index];
					if((cacheInst.startFrame <= target.currentFrame) && (target.currentFrame <= cacheInst.endFrame)){
						cacheInst.instance.cache(cacheInst.x, cacheInst.y, cacheInst.w, cacheInst.h);
					}
				}
			}
		}
	}
}


})(createjs = createjs||{}, AdobeAn = AdobeAn||{});
var createjs, AdobeAn;