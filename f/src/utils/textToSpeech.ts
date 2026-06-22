/**
 * Text-to-Speech utility for campaign announcements
 */

interface SpeechOptions {
  voice?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
}

/**
 * Speaks the given text using the Web Speech API
 * @param text - The text to speak
 * @param options - Optional speech configuration
 */
export const speakText = (
  text: string,
  options: SpeechOptions = {},
): Promise<void> => {
  return new Promise((resolve, reject) => {
    // Check if speech synthesis is supported
    if (!("speechSynthesis" in window)) {
      console.warn("Text-to-speech not supported in this browser");
      resolve(); // Don't fail, just skip the speech
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    // Set default options
    utterance.rate = options.rate || 1.0;
    utterance.pitch = options.pitch || 1.0;
    utterance.volume = options.volume || 0.8;

    // Set voice if specified
    if (options.voice) {
      const voices = window.speechSynthesis.getVoices();
      const selectedVoice = voices.find((voice) =>
        voice.name.toLowerCase().includes(options.voice!.toLowerCase()),
      );
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
    }

    // Event handlers
    utterance.onend = () => resolve();
    utterance.onerror = (event) => {
      console.error("Speech synthesis error:", event.error);
      resolve(); // Don't fail the operation, just log the error
    };

    // Speak the text
    window.speechSynthesis.speak(utterance);
  });
};

/**
 * Announces campaign start with a predefined message
 * @param campaignName - The name of the campaign being started
 */
export const announceCampaignStart = async (
  campaignName: string,
): Promise<void> => {
  const message = `Campaign ${campaignName} is now starting. All systems are ready for operation.`;

  try {
    await speakText(message, {
      rate: 0.9,
      pitch: 1.1,
      volume: 0.8,
    });
  } catch (error) {
    console.error("Failed to announce campaign start:", error);
  }
};

/**
 * Announces campaign pause
 * @param campaignName - The name of the campaign being paused
 */
export const announceCampaignPause = async (
  campaignName: string,
): Promise<void> => {
  const message = `Campaign ${campaignName} has been paused.`;

  try {
    await speakText(message, {
      rate: 0.9,
      pitch: 1.0,
      volume: 0.8,
    });
  } catch (error) {
    console.error("Failed to announce campaign pause:", error);
  }
};

/**
 * Announces campaign stop
 * @param campaignName - The name of the campaign being stopped
 */
export const announceCampaignStop = async (
  campaignName: string,
): Promise<void> => {
  const message = `Campaign ${campaignName} has been stopped.`;

  try {
    await speakText(message, {
      rate: 0.9,
      pitch: 1.0,
      volume: 0.8,
    });
  } catch (error) {
    console.error("Failed to announce campaign stop:", error);
  }
};

/**
 * Get available voices for speech synthesis
 */
export const getAvailableVoices = (): SpeechSynthesisVoice[] => {
  if (!("speechSynthesis" in window)) {
    return [];
  }
  return window.speechSynthesis.getVoices();
};
