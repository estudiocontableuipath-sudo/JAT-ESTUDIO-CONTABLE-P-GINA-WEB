import React from 'react';
import {registerRoot,Composition} from 'remotion';
import {ReelJat} from './reel';
registerRoot(()=> <Composition id="ReelConMusica" component={ReelJat} durationInFrames={900} fps={30} width={1080} height={1920}/>);
