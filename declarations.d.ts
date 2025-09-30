declare module '*.svg' {
  import * as React from 'react';
    import { SvgProps } from 'react-native-svg';
  const content: React.FC<SvgProps>;
  export default content;
}

// Fallback types if TS can't resolve react-native-svg (Expo provides it at runtime)
declare module 'react-native-svg' {
  import * as React from 'react';
  export interface SvgProps extends React.ComponentProps<any> {}
  const Svg: React.ComponentType<SvgProps>;
  export const Path: React.ComponentType<any>;
  export const G: React.ComponentType<any>;
  export default Svg;
}


