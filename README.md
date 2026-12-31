# Facebook Ad and AI Blocker
Browser extension that blocks ads, sponsored and AI generated content of Facebook.

## Features

* Block ads and sponsored content: Hide posts, reels and other panels that represent ads and sponsored content.
* Block AI generated content: Hide posts and reels that are AI generated.
* Customize blocking scope: Define where content hiding should be enabled and what should be blocked.

## Installation (Developer Mode)

To run this extension locally on Google Chrome or any Chromium-based browser:
1. Clone or download this repository to your local machine:bash
git clone [repository-url](https://github.com/karenpommeroy/facebook-ad-and-ai-blocker.git)
2. Open browser and navigate to chrome://extensions/.
3. Enable Developer mode by toggling the switch in the top-right corner.
4. Click Load unpacked in the top-left corner.
5. Select the root folder of the downloaded extension (the folder containing manifest.json).

## Usage

1. Click the **Facebook Ad and AI Blocker** icon in your browser toolbar (pin it for quick access).
2. Extension popup shows info about blocked content for current session as well as total since extension was installed.
3. You can quickly disable/enable blocking from extension popup.

![Popup](./public/assets/screenshot1.png)

## Settings

Settings panel allows for following customization:

1. Deciding what should be blocked (ads, ai generated content).
2. Deciding where blocking should occur (news feed, search, groups, reels).
3. Setting scroll update throttle (how much of page has to be scrolled before extension reads the page and blocking is applied, default: every 200px).

![Settings](./public/assets/screenshot2.png)

4. Specifying custom labels that identify ads and AI generated content. By default extension supports following Facebook languages:

- English
- German
- Spanish
- French
- Italian
- Polish
- Chinese (Simplified and Traditional)
- Hindi
- Arabic

If you have Facebook language set to different language, you can specify what text should the extension look for in order to consider content to be an ad or AI generated.

![Ad Label](./public/assets/screenshot3.png)
![AI Content Label](./public/assets/screenshot4.png)

## Project Structure

![Code Structure](./public/assets/diagram.svg)

## Permissions

* activeTab – used to read or modify the content of the current tab when you click the extension.
* tabs – used to gey the url of opened tabs so that it only operates on Facebook pages.
* storage – used to save your preferences locally.

## License

This project is licensed under the MIT License.
