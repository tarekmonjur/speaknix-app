import RNFetchBlob from 'rn-fetch-blob';

export const SOUND_TEMP_LOCATION = RNFetchBlob.fs.dirs.DocumentDir;
export const AUDIO_EXTENSION = '.mp3';

export const PRODUCT_PRICE_DIVIDER = 100;

export const DEFAULT_VOICE_SETTING = {
  stability: 0.5,
  similarity_boost: 0.5,
  style: 0,
  use_speaker_boost: true,
};

export const ERROR_402_TEXT =
  'You exceeded your current quota, please check your plan and billing details.';

export const VOICE_PARAMETERS = {
  genders: [
    { name: 'Female', code: 'female' },
    { name: 'Male', code: 'male' },
  ],
  accents: [
    { name: 'American', code: 'american' },
    { name: 'British', code: 'british' },
    { name: 'African', code: 'african' },
    { name: 'Australian', code: 'australian' },
    { name: 'Indian', code: 'indian' },
  ],
  ages: [
    { name: 'Young', code: 'young' },
    { name: 'Middle Aged', code: 'middle_aged' },
    { name: 'Old', code: 'old' },
  ],
  minimum_characters: 100,
  maximum_characters: 1000,
  minimum_accent_strength: 0.3,
  maximum_accent_strength: 2.0,
};
