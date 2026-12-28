type MediaDetails = HTMLVideoElement & {
  audioTracks?: { readonly length: number }
  mozHasAudio?: boolean
  webkitAudioDecodedByteCount?: number
  webkitVideoDecodedByteCount?: number
}

export function playsWithoutSound(video: HTMLVideoElement) {
  const { audioTracks, mozHasAudio, webkitAudioDecodedByteCount, webkitVideoDecodedByteCount } = video as MediaDetails
  if (audioTracks) return audioTracks.length === 0
  if (mozHasAudio !== undefined) return !mozHasAudio
  return webkitAudioDecodedByteCount === 0 && Boolean(webkitVideoDecodedByteCount)
}
