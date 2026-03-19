import { spawn, ChildProcess } from 'child_process'

let activeProcess: ChildProcess | null = null
let recordingPath: string | null = null
let recordingStartedAt: Date | null = null

export function startRecording(outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (activeProcess) {
      reject(new Error('Recording already in progress'))
      return
    }

    recordingPath = outputPath
    recordingStartedAt = new Date()

    activeProcess = spawn('xcrun', [
      'simctl', 'io', 'booted', 'recordVideo', '--force', outputPath
    ])

    let resolved = false

    // xcrun writes "Recording started" to stderr once the first frame is ready
    activeProcess.stderr?.on('data', (data: Buffer) => {
      if (!resolved && data.toString().includes('Recording started')) {
        resolved = true
        resolve()
      }
    })

    activeProcess.on('error', (err) => {
      activeProcess = null
      recordingPath = null
      recordingStartedAt = null
      reject(err)
    })

    activeProcess.on('exit', (code) => {
      if (!resolved) {
        resolved = true
        reject(new Error(`xcrun exited unexpectedly with code ${code}`))
      }
      activeProcess = null
    })

    // Fallback: resolve after 3s even if we don't see "Recording started"
    setTimeout(() => {
      if (!resolved) {
        resolved = true
        resolve()
      }
    }, 3000)
  })
}

export function stopRecording(): Promise<{ path: string; startedAt: Date }> {
  return new Promise((resolve, reject) => {
    if (!activeProcess || !recordingPath) {
      reject(new Error('No active recording'))
      return
    }

    const path = recordingPath
    const startedAt = recordingStartedAt ?? new Date()

    activeProcess.on('exit', () => {
      activeProcess = null
      recordingPath = null
      recordingStartedAt = null
      resolve({ path, startedAt })
    })

    // SIGINT causes xcrun to finalize the mp4 cleanly
    activeProcess.kill('SIGINT')
  })
}

export function isRecording(): boolean {
  return activeProcess !== null
}

export function getRecordingStartedAt(): Date | null {
  return recordingStartedAt
}
