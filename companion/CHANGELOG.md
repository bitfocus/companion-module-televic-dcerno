# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Hostnames can be used as the address.
- The serial number of a microphone can be typed in or set with an expression.

### Changed

- Moved to the current Companion module API.
- What is sent and received is always written to the debug log, so the setting for that is gone.

### Fixed

- **Turn Off All Microphones** and the recording preset did nothing.
- The connection comes back by itself after the central unit refused it or didn't answer.
- Volume steps no longer send an empty value before the volume is known.

## [1.0.2]

- Last release for Companion 2.
