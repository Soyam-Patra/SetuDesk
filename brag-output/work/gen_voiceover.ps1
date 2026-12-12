Add-Type -AssemblyName System.Runtime.WindowsRuntime
[Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType=WindowsRuntime] | Out-Null

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]

function Await-WinRT($op, $resultType) {
    $task = $asTaskGeneric.MakeGenericMethod($resultType).Invoke($null, @($op))
    $task.Wait()
    return $task.Result
}

$synth = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$mark = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.DisplayName -like '*Mark*' } | Select-Object -First 1
if ($mark) { $synth.Voice = $mark }
$synth.Options.SpeakingRate = 1.12

$clips = @(
    @{ id = 'vo1'; text = "A dropped 2G signal shouldn't cost a citizen three days of wages." },
    @{ id = 'vo2'; text = "Meet SetuDesk, a multilingual public service desk for Odia, Hindi, and English." },
    @{ id = 'vo3'; text = "Citizens speak, type, or use a basic 2G keypad. Nothing is checked until they grant consent, and records verify with zero PDFs." },
    @{ id = 'vo4'; text = "When networks drop, the CSC kiosk queues requests locally on the device and syncs cleanly without duplicates." },
    @{ id = 'vo5'; text = "In a separate admin portal, officers see masked flags, approve routing, and handle API outages." },
    @{ id = 'vo6'; text = "SetuDesk. Consent first. Zero lost requests." }
)

$outDir = "d:\agenticx\brag-output\work\audio"
$ffprobe = "D:\ffmpeg\ffmpeg-2026-07-13-git-9c2aabaa34-essentials_build\bin\ffprobe.exe"

foreach ($c in $clips) {
    $stream = Await-WinRT ($synth.SynthesizeTextToStreamAsync($c.text)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
    $size = [uint32]$stream.Size
    $reader = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
    $null = Await-WinRT ($reader.LoadAsync($size)) ([uint32])
    $bytes = New-Object byte[] $size
    $reader.ReadBytes($bytes)
    $wavPath = Join-Path $outDir "$($c.id).wav"
    [System.IO.File]::WriteAllBytes($wavPath, $bytes)
    $dur = & $ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 $wavPath
    Write-Output "$($c.id): ${dur}s"
    $reader.Dispose()
    $stream.Dispose()
}
