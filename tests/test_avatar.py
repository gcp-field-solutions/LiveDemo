from types import SimpleNamespace as Obj
import asyncio
import base64
import pytest
from google.genai import types
import live

def test_avatar_sdk_and_preview_agree():
    r = live.Request(avatar=True, voice='Puck')
    preview = live.plan(r)['request']['setup']
    config = live.live_connect_config(r)
    assert preview['response_modalities'] == ['VIDEO']
    assert config.response_modalities == [types.Modality.VIDEO]
    assert config.avatar_config.avatar_name == preview['avatar_config']['avatar_name'] == 'Ben'
    assert config.speech_config.voice_config.prebuilt_voice_config.voice_name == 'Puck'
    assert live.live_connect_config(live.Request()).avatar_config is None
    for r in [live.Request(avatar=True, engine='transcribe', model=live.MODEL_TRANSCRIBE), live.Request(avatar=True, avatar_name='unknown')]:
        with pytest.raises(live.UserError): live.plan(r)

def test_mp4_is_never_emitted_as_pcm_even_when_sdk_data_duplicates_it():
    raw = b'\x00\x00\x00\x14ftypdash'
    msg = Obj(data=raw, server_content=Obj(model_turn=Obj(parts=[Obj(inline_data=Obj(data=raw, mime_type='video/mp4'))])))
    parsed = live.parse_live_message(msg)
    assert parsed['video'] == raw
    assert parsed['video_mime'] == 'video/mp4'
    assert 'audio' not in parsed
    audio = live.parse_live_message(Obj(data=b'pcm', server_content=Obj(model_turn=Obj(parts=[Obj(inline_data=Obj(data=b'pcm', mime_type='audio/pcm'))]))))
    assert audio['audio'] == b'pcm'  # Original path still deduplicates audio.

def test_video_forwarding_and_session_cleanup(monkeypatch):
    closed = []
    raw = b'fragment'
    class Session:
        async def receive(self):
            yield Obj(server_content=Obj(model_turn=Obj(parts=[Obj(inline_data=Obj(data=raw, mime_type='video/mp4'))])))
            await asyncio.sleep(100)
    class Connection:
        async def __aenter__(self): return Session()
        async def __aexit__(self, *args): closed.append(True)
    monkeypatch.setattr(live, 'live_client', lambda _: Obj(aio=Obj(live=Obj(connect=lambda **kw: Connection()))))
    async def incoming():
        await asyncio.sleep(100)
        yield None
    async def check():
        events = live.iter_session_events(live.Request(avatar=True), incoming())
        assert (await anext(events))['type'] == 'start'
        assert (await anext(events))['type'] == 'ready'
        event = await anext(events)
        assert base64.b64decode(event['video_b64']) == raw
        assert 'audio_b64' not in event
        await events.aclose()
    asyncio.run(check())
    assert closed == [True]

def test_avatar_page_and_audio_endpoint_guard(client):
    assert client.get('/avatar').status_code == 200
    assert '/avatar' in client.get('/').text
    assert client.get('/static/avatar-player.js').status_code == 200
    with pytest.raises(live.UserError, match='/avatar'):
        asyncio.run(live.speak_turn(live.Request(engine='textturn', text='hi', avatar=True)))
