# Televic D-Cerno

Controls a Televic D-Cerno conference system through its central unit.

D-Cerno AE has a different way of remote control and is not supported.

## Configuration

- **Address**: the IP address or hostname of the central unit. The connection uses TCP port 5011.

## Actions

- **Set Microphone Status**: turns a microphone on, off or to request, or toggles it. The list shows the microphones that the central unit has reported. You can also type in a serial number.
- **Turn Off All Microphones (Except Chairmen)**
- **Start/Stop/Pause Recording**
- **Set Conference Mode**: microphone mode and activation type.
- **Set Max Open Microphones**
- **Set Loudspeaker Volume** and **Set Headphone Volume**: 0 to 24. There are actions for one step up or down too.

## Feedbacks

- **Show Mic Status On Button**: a microphone is off, on or pending.
- **Show Recording Status On Button**: the recording is stopped, running or paused.

## Variables

- `information`, `type`, `name`, `version` and `svr`: details of the central unit.
- `lsvol` and `hpvol`: loudspeaker and headphone volume.
- `mmo`, `mio`, `mat` and `mam`: microphone mode, options, activation type and maximum of open microphones.
- `recstat`: Stopped, Recording or Paused.
- `micstatus_` followed by the serial number: Off, On or Pending. These appear when the central unit reports the microphones.

## Presets

A toggle button for every microphone that the central unit has reported, and a button for recording.
