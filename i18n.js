/* Collied i18n: English <-> Japanese. Loaded before app.js.
   English stays in the code. In Japanese mode every text node / label is translated when it is drawn
   (exact phrases first, then patterns for text with numbers). Song titles, artists and lyrics are never touched. */
(function(){
  'use strict';
  var KEY = 'collied_lang', lang = 'en';
  try { lang = localStorage.getItem(KEY) === 'ja' ? 'ja' : 'en'; } catch (e) {}

  // ---------- exact phrases ----------
  var D = {
    'Sync speed & pitch':'速度とピッチを同期',
    'Both move together':'両方が一緒に動きます',
    'Saved per song.':'曲ごとに記憶されます。',
    'Tap the number to reset to 1.00x. Saved per song.':'数字をタップすると1.00xに戻ります。曲ごとに記憶されます。',
    'Slider 0.01x, +/- buttons 0.05x. Tap the number to reset to 1.00x. Saved per song.':'スライダーは0.01x、+/-ボタンは0.05x刻み。数字をタップすると1.00xに戻ります。曲ごとに記憶されます。',
    'Slider 0.01x, +/- buttons 0.05x. Tap the number to reset to 1.00x. Separate pitch works in the installed app.':'スライダーは0.01x、+/-ボタンは0.05x刻み。数字をタップすると1.00xに戻ります。ピッチ単独の変更はインストール版アプリで動作します。',
    'Theme':'テーマ',
    'OLED Black':'OLEDブラック',
    'Dark':'ダーク',
    'Light':'ライト',
    'Custom':'カスタム',
    'Custom colour':'カスタムカラー',
    'Red':'レッド',
    'Coral':'コーラル',
    'Amber':'アンバー',
    'Gold':'ゴールド',
    'Green':'グリーン',
    'Emerald':'エメラルド',
    'Teal':'ティール',
    'Sky':'スカイ',
    'Blue':'ブルー',
    'Indigo':'インディゴ',
    'Purple':'パープル',
    'Rose':'ローズ',
    'Tap the number to reset to 1.00x. Separate pitch works in the installed app.':'数字をタップすると1.00xに戻ります。ピッチ単独の変更はインストール版アプリで動作します。',
    'Pulse with music':'音楽に合わせて脈打つ',
    'Cover behind lyrics':'歌詞の後ろにカバーを表示',
    'Save per song':'曲ごとに保存',
    'Play on connect':'接続時に再生',
    'Restart after 3s first':'3秒後は先に曲頭へ戻る',
    'Draw circle on cover':'カバー上に円を描く',
    'Android ExoPlayer':'Android ExoPlayer',
    'Native ExoPlayer is active.':'ネイティブExoPlayerが有効です。',
    'Using browser audio.':'ブラウザのオーディオを使用中です。',
    'Tune surface':'表面を微調整',
    'Smooth volume fade':'滑らかな音量フェード',
    'Disable blur and glow':'ぼかしとグローをオフ',
    'Show 12x under songs':'曲の下に12xを表示',
    'Haptic taps':'タップ時に振動',
    'Auto-add new songs':'新しい曲を自動追加',
    'No duplicate copies':'重複コピーなし',
    'iTunes & lrclib.net':'iTunes と lrclib.net',
    'Privacy & system':'プライバシーとシステム',
    'Online features':'オンライン機能',
    'Lyrics, covers & updates':'歌詞・カバー・更新確認',
    'Problem report':'不具合レポート',
    'Battery limit is off for Collied.':'Colliedのバッテリー制限はオフです。',
    'Set Collied to Unrestricted for background playback.':'バックグラウンド再生のためColliedを「制限なし」にしてください。',
    'Help & license':'ヘルプとライセンス',
    'Last 7 days':'過去7日間',
    '7 days ago':'7日前',
    'Online features are off.':'オンライン機能はオフです。',
    'Online features are switched off':'オンライン機能はオフです',
    'Could not export recap':'リキャップを書き出せませんでした',
    'Player volume and bass boost run directly in the browser.':'プレーヤーの音量とバスブーストはブラウザ内で直接動作します。',
    'Echo and reverb are made inside Collied (Web Audio in browser, custom DSP in Android app). Tap to step Off, Low, Mid, High.':'エコーとリバーブはCollied内部で生成されます(ブラウザではWeb Audio、Androidアプリでは独自DSP)。タップでオフ→小→中→大と切り替わります。',
    'Sort':'並べ替え',
    'Sort songs':'曲を並べ替え',
    'Title (A-Z)':'タイトル順 (A-Z)',
    'Most played':'再生回数が多い順',
    'Recently added':'最近追加した順',
    'Longest first':'長い順',
    'Shortest first':'短い順',
    'Edit song info':'曲の情報を編集',
    'Edit song info…':'曲の情報を編集…',
    'Album':'アルバム',
    'Save as playlist':'プレイリストに保存',
    'Clear queue':'キューを消去',
    'Queue cleared':'キューを消去しました',
    'Reorder':'並べ替え',
    'Reorder playlist':'プレイリストを並べ替え',
    'Reorder songs…':'曲順を並べ替え…',
    'Check missing files':'不足ファイルを確認',
    'All original files are present':'元のファイルはすべて揃っています',
    'Missing original files':'見つからない元のファイル',
    'Remove missing from Collied':'見つからない曲をColliedから削除',
    'Mirror changes across both':'片方を変えると両方に反映',
    'Apply':'適用',
    'Reset':'リセット',
    'With Sync off, Speed and Pitch move on their own. Each song remembers its own setting.':'同期をオフにすると、速度とピッチは別々に動きます。設定は曲ごとに記憶されます。',
    'Sync on: both move together':'同期オン: 両方が一緒に動きます',
    'Sync off: speed and pitch move on their own':'同期オフ: 速度とピッチは別々に動きます',
    'License':'ライセンス',
    'Open source license (Apache 2.0)':'オープンソースライセンス(Apache 2.0)',
    'Open source license':'オープンソースライセンス',
    'Collied is free software under the Apache License, Version 2.0. You may use, change and share it under these terms. It comes without any warranty.':'Colliedは Apache License 2.0 の下で公開されているフリーソフトウェアです。この条件のもとで使用・変更・共有できます。保証はありません。',

    'Privacy':'プライバシー',
    'Online features (lyrics, covers, downloads, update check)':'オンライン機能(歌詞・カバー・ダウンロード・更新確認)',
    'Collied has no account, no ads and no tracking. When online features are on, a lookup sends the song title and artist to the lyrics or cover site, and that site sees your IP address, like any website. Switch it off and nothing leaves this phone.':'Colliedにはアカウントも広告も追跡もありません。オンライン機能がオンのとき、検索では曲名とアーティスト名が歌詞やカバーのサイトに送られ、そのサイトにはあなたのIPアドレスが見えます(どのサイトでも同じです)。オフにすると、この端末から何も送信されません。',
    'Problems and crashes':'不具合とクラッシュ',
    'Copy problem report':'不具合レポートをコピー',
    'Clear':'消去',
    'Online features are on':'オンライン機能をオンにしました',
    'Online features are off. Nothing leaves this phone.':'オンライン機能をオフにしました。この端末から何も送信されません。',
    'Report copied':'レポートをコピーしました',
    'Select and copy the report':'レポートを選択してコピーしてください',
    'Cleared':'消去しました',
    'Synced: speed and pitch move together':'同期中: 速度とピッチが一緒に動きます',
    'Sync speed and pitch':'速度とピッチを同期',
    'Pitch':'ピッチ',
    'Pitch now follows the speed':'ピッチが速度に連動します',
    'Move Pitch on its own to split it from the speed. Press Sync to join them again. Each song remembers its own setting.':'ピッチだけを動かすと速度と分かれます。「同期」を押すとまた一緒になります。設定は曲ごとに記憶されます。',
    'In the browser, pitch can only follow the speed or stay at 1.00x. Separate pitch works in the installed app.':'ブラウザではピッチは速度に連動するか1.00xのままです。ピッチ単独の変更はインストールしたアプリで動作します。',

    'Remix':'リミックス',
    'Make a remix from two songs':'2曲からリミックスを作る',
    'Crossfade one song into another, or play both together. The result is saved as a new song in the Remix list. Songs must already be in your library.':'1曲をもう1曲へクロスフェードするか、2曲を同時に再生します。結果は新しい曲としてリミックス一覧に保存されます。曲は先にライブラリに入っている必要があります。',
    'Mix two songs into one':'2曲を1曲にミックス',
    'Song A':'曲A',
    'Song B':'曲B',
    'Start (s)':'開始(秒)',
    'Use (s)':'使う長さ(秒)',
    'How to mix':'ミックス方法',
    'Crossfade':'クロスフェード',
    'Overlay':'オーバーレイ',
    'Fade length':'フェードの長さ',
    'Song A plays, then fades into song B.':'曲Aが流れ、曲Bへフェードします。',
    'Song B starts after':'曲Bの開始まで',
    'Volume A':'音量A',
    'Volume B':'音量B',
    'Both songs play together. Songs with a different speed will not line up by themselves.':'2曲が同時に流れます。速さが違う曲は自動では合いません。',
    'Make remix':'リミックスを作る',
    'Your remix':'あなたのリミックス',
    'Save to Remix':'リミックスに保存',
    'Discard':'破棄',
    'Choose two songs.':'2曲を選んでください。',
    'Reading the songs…':'曲を読み込み中…',
    'Mixing…':'ミックス中…',
    'Saving the file…':'ファイルを作成中…',
    'Remix is ready':'リミックスができました',
    'Could not save the remix':'リミックスを保存できませんでした',
    'Saved in the Remix list':'リミックス一覧に保存しました',
    'Remix with another song…':'別の曲とリミックス…',
    'No remixes yet.<br>Open <b>Settings > Advanced > Remix</b> to mix two songs.':'リミックスはまだありません。<br><b>設定 > 詳細設定 > リミックス</b>で2曲をミックスできます。',

    // tabs / chips / header
    'Library':'ライブラリ','Songs':'曲','Favourites':'お気に入り','Albums':'アルバム','Playlists':'プレイリスト','Artists':'アーティスト',
    'Stats':'統計','Settings':'設定','Back':'戻る','Close':'閉じる','Search':'検索','Add songs':'曲を追加','Online':'オンライン',
    'All time':'全期間','30 days':'30日間','7 days':'7日間','Day':'日別',
    // settings groups
    'Player':'プレーヤー','Look':'デザイン','Library ':'ライブラリ','About':'情報','Language':'言語',
    'Lyrics glow':'歌詞のグロー','Lyrics pulse with the music':'歌詞が音楽に合わせて脈打ちます',
    'Lyrics background':'歌詞の背景','Show the cover behind the lyrics page':'歌詞ページの後ろにカバーを表示します',
    'Remember A-B loop':'A-Bループを記憶','Keep the loop for each song':'曲ごとにループを保存します',
    'Headphone autoplay':'ヘッドホン自動再生','Play when headphones connect':'ヘッドホン接続時に再生します',
    'Native player':'ネイティブプレーヤー','Android app, recommended':'Androidアプリ用・推奨',
    'Add Collied to quick settings':'Colliedをクイック設定に追加','Allow glow (microphone)':'グローを許可(マイク)','Check media notification':'メディア通知を確認',
    'Accent colour':'アクセントカラー','Font':'フォント','Surface style':'表面スタイル','Soft':'ソフト','Flat':'フラット',
    'Blur':'ぼかし','Transparency':'透明度','Edge light':'縁の光','Softness':'やわらかさ','Roundness':'丸み','Reset appearance':'デザインをリセット',
    'Blur 0 turns the glass blur off (smoother on slow phones).':'ぼかしを0にするとガラスのぼかしが切れます(低速な端末でも滑らか)。',
    'Animations':'アニメーション','Full':'フル','Calm':'控えめ','Off':'オフ','Calm keeps only quick fades. Off is the lightest.':'「控えめ」は短いフェードだけ。「オフ」が最も軽いです。',
    'Soft fade':'ソフトフェード','On play, pause and song change':'再生・一時停止・曲の切替時',
    'Battery saver look':'省電力デザイン','No blur or glow. Smoother on slow phones':'ぼかしとグローなし。低速な端末でも滑らか',
    'Vibration feedback':'バイブレーション','Small buzz on likes, drags and presses':'いいね・ドラッグ・タップで軽く振動します',
    'Rhythm backup':'Rhythmバックアップ','Import Rhythm backup':'Rhythmバックアップを読み込む','Export merged backup':'統合バックアップを書き出す',
    'Stats, playlists and favourites come in. Export one merged backup to restore in Rhythm.':'統計・プレイリスト・お気に入りが取り込まれます。統合バックアップを書き出すとRhythmに復元できます。',
    'Covers & lyrics':'カバーと歌詞','Find missing ones on start':'起動時に不足分を探す','Covers (iTunes) and lyrics (lrclib.net)':'カバー(iTunes)と歌詞(lrclib.net)',
    'Find covers & lyrics now':'カバーと歌詞を今すぐ探す','Import .lrc files':'.lrcファイルを読み込む',
    'Saved cover and lyrics inside the song files are used first. Online lookup only fills what is missing.':'曲ファイル内のカバーと歌詞を優先して使います。オンライン検索は不足分だけ補います。',
    'Data':'データ','Back up Collied data':'Colliedのデータをバックアップ','Restore Collied data':'Colliedのデータを復元','Re-match songs with Rhythm':'Rhythmと曲を再照合',
    'Remove all songs':'すべての曲を削除','Reset Collied plays':'Colliedの再生記録をリセット',
    'Updates':'アップデート','Check for updates':'アップデートを確認','Change repo':'リポジトリを変更','Looks at your GitHub Releases for a newer APK.':'GitHub Releasesで新しいAPKを探します。',
    'Install app':'アプリをインストール',
    // player
    'Speed':'速度','Lyrics':'歌詞','System':'システム','More':'その他','Like':'いいね','Next':'次へ','Previous':'前へ','Play or pause':'再生/一時停止',
    'Repeat':'リピート','Shuffle':'シャッフル','Sleep timer':'スリープタイマー','Song wave, drag to seek':'波形をドラッグしてシーク','Song wave, tap to seek':'波形をタップしてシーク',
    'Speed and pitch':'速度とピッチ','System volume and bass':'システム音量とバス','Up next':'次に再生','Queue':'キュー',
    'Speed & pitch':'速度とピッチ','Song info':'曲の情報','Play':'再生','Play this song':'この曲を再生','Play it':'再生する','Play next':'次に再生','Plays next':'次に再生します',
    'Listen':'再生','Stop':'停止','Stopped':'停止しました','Add':'追加','Save':'保存','Saved':'保存しました','Cancel':'キャンセル','Enter':'入力','Start':'開始',
    'Download':'ダウンロード','Download APK':'APKをダウンロード','Open release page':'リリースページを開く','Re-fetch':'再取得','Turn off':'オフにする','Clear loop':'ループを解除',
    'Set A here':'ここをAに設定','Set B here':'ここをBに設定','Reset to 1.00x':'1.00xに戻す','Back to 1.00x':'1.00xに戻しました',
    'Faster':'速く','Slower':'遅く','Minutes':'分','Move':'移動','Options':'オプション','Remove':'削除','Next day':'翌日','Previous day':'前日',
    'Start typing a song or artist':'曲名またはアーティスト名を入力','client id':'クライアントID',
    'Speed and pitch move together. 0.50x to 3.00x. Each song remembers its own setting.':'速度とピッチは連動します(0.50x〜3.00x)。曲ごとに設定を記憶します。',
    'Use phone volume':'端末の音量を使う','Tick to change the phone volume from here':'チェックすると、ここから端末の音量を変更できます',
    'Volume':'音量','Bass':'バス','Echo':'エコー','Reverb':'リバーブ','Low':'小','Mid':'中','High':'大',
    'Only a bass boost, kept far from the volume bar. It uses the phone\'s own bass effect and some phones do not support it. 0% leaves your phone\'s sound untouched (keep it at 0% if you use Dolby).':'バスブーストのみで、音量バーとは独立しています。端末のバス効果を使うため、非対応の端末もあります。0%なら端末の音は変わりません(Dolbyを使う場合は0%のままにしてください)。',
    'Echo and reverb are made by Collied inside the app (they do not use the phone\'s sound effects). Tap to step Off, Low, Mid, High. Your choice is remembered.':'エコーとリバーブはColliedがアプリ内で生成します(端末のサウンドエフェクトは使いません)。タップでオフ→小→中→大と切り替わり、選択は記憶されます。',
    'Echo and reverb work in the installed app.':'エコーとリバーブはインストール版アプリで使えます。',
    'Volume and bass work in the installed app. In the browser, use the phone volume keys.':'音量とバスはインストール版アプリで使えます。ブラウザでは端末の音量キーを使ってください。',
    'Switch output device':'出力デバイスを切り替え','Could not open the output panel':'出力パネルを開けませんでした',
    'Loop a part':'一部をループ','Loop a part (A-B)…':'一部をループ(A-B)…','Loop cleared':'ループを解除しました','Looping (saved for this song)':'ループ中(この曲に保存)',
    'Playing saved A-B':'保存したA-Bを再生中','Saved A-B loop':'A-Bループを保存しました','A set':'Aを設定しました','Set A first':'先にAを設定してください','B must be after A':'BはAより後にしてください',
    'Play to the start of your favourite part, tap Set A. At the end of it, tap Set B. That part then repeats until you clear it or change the song.':'好きな部分の始まりまで再生して「Aに設定」をタップし、終わりで「Bに設定」をタップします。解除するか曲を変えるまでその部分を繰り返します。',
    'A-B will be remembered per song':'A-Bは曲ごとに記憶されます','A-B will not start by itself':'A-Bは自動で始まりません',
    'Start point cleared':'開始位置を解除しました','Beginning':'最初','Start point':'開始位置',
    'Sleep after this song':'この曲の後にスリープ','Sleep timer off':'スリープタイマーをオフにしました','Sleep timer: paused':'スリープタイマー: 一時停止','Enter 1 to 600 minutes':'1〜600分で入力してください',
    'Shuffle on':'シャッフル オン','Shuffle off':'シャッフル オフ','Repeat off':'リピート オフ','Repeat all':'全曲リピート','Repeat one':'1曲リピート',
    'Nothing queued after this song.':'この曲の後に待機中の曲はありません。','After this song':'この曲の後に','Tap play to start':'再生ボタンで開始','Cannot play this one':'この曲は再生できません',
    'File missing':'ファイルがありません','Could not load this song':'この曲を読み込めませんでした','Added to queue':'キューに追加しました','Add to queue':'キューに追加',
    // lyrics
    'Search lyrics':'歌詞を検索','Search lyrics manually…':'歌詞を手動で検索…','Synced lyrics':'同期歌詞','Instrumental':'インストゥルメンタル','Jumped to this line':'この行へ移動しました',
    'Lyrics saved':'歌詞を保存しました','No lyrics found for this song.':'この曲の歌詞は見つかりませんでした。','Use More, then "Search lyrics manually…"':'「その他」→「歌詞を手動で検索…」をお試しください',
    'Could not reach lrclib.':'lrclibに接続できません。','Check your internet and tap Lyrics again.':'インターネットを確認してから、もう一度「歌詞」をタップしてください。',
    'Could not reach lrclib. Check your internet.':'lrclibに接続できません。インターネットを確認してください。','Searching lrclib…':'lrclibを検索中…','Searching…':'検索中…','Search failed (offline or blocked)':'検索に失敗しました(オフラインまたはブロック)',
    'Nothing found':'見つかりませんでした','Nothing found.':'見つかりませんでした。','Loading…':'読み込み中…','Loading tracks…':'曲を読み込み中…','Checking...':'確認中…',
    // song menu
    'Add to favourites':'お気に入りに追加','Remove from favourites':'お気に入りから削除','Remove from liked':'いいねを外す','Like this song':'この曲にいいね',
    'Add to playlist':'プレイリストに追加','Add to playlist…':'プレイリストに追加…','New playlist':'新しいプレイリスト','Playlist':'プレイリスト','Rename playlist':'プレイリスト名を変更','Rename…':'名前を変更…','Delete playlist':'プレイリストを削除',
    'Remove from this playlist':'このプレイリストから削除','Remove from Collied':'Colliedから削除','Edit title & artist…':'タイトルとアーティストを編集…','Set cover from a photo…':'写真からカバーを設定…','Find cover online':'カバーをオンラインで探す',
    'Already there':'すでに追加済み','Not added':'追加されませんでした','Every song in your library is already in this playlist.':'ライブラリのすべての曲がすでにこのプレイリストに入っています。',
    'Cover found':'カバーが見つかりました','Cover saved':'カバーを保存しました','No cover found':'カバーが見つかりません','Could not download the cover':'カバーをダウンロードできませんでした','Could not read that image':'その画像を読み込めませんでした','Cover search needs internet':'カバー検索にはインターネットが必要です',
    'Covers & lyrics updated':'カバーと歌詞を更新しました','Offline: online lookup skipped.':'オフライン: オンライン検索をスキップしました。',
    'Your settings for this song':'この曲の設定','Not saved yet':'未保存','Unknown':'不明','Unknown album':'不明なアルバム','Unknown artist':'不明なアーティスト','Various artists':'複数のアーティスト','None':'なし','Never':'なし',
    'Title':'タイトル','Artist':'アーティスト','Format':'形式','Size':'サイズ','Length':'長さ','Song':'曲','Bitrate (estimated)':'ビットレート(推定)','Flac':'FLAC','Ogg Vorbis':'Ogg Vorbis','VBR MP3':'VBR MP3','128Kbps MP3':'128Kbps MP3',
    'Plays and time come from your history (Rhythm backup plus what Collied logged), so they can differ a little from what you actually listened to.':'再生回数と時間は履歴(Rhythmバックアップ+Colliedの記録)から算出するため、実際に聴いた内容と少し異なる場合があります。',
    // library
    'No songs yet.':'曲がまだありません。','Tap':'「','and pick files from your phone.':'」をタップして端末のファイルを選んでください。',
    'No songs here yet. Tap Add songs to pick from your library.':'まだ曲がありません。「曲を追加」をタップしてライブラリから選んでください。',
    'No songs on this phone yet. Add songs in Library first.':'この端末にはまだ曲がありません。先にライブラリで曲を追加してください。',
    'No favourites yet.':'お気に入りはまだありません。','Open a song\'s menu and choose':'曲のメニューから「','.':'」を選んでください。',
    'No albums found.':'アルバムが見つかりません。','No artists yet.':'アーティストはまだありません。',
    'No playlists yet.':'プレイリストはまだありません。','Import a Rhythm backup to bring yours in, or create one.':'Rhythmバックアップを読み込むか、新しく作成してください。',
    'Could not load tracks':'曲を読み込めませんでした','Storage unavailable':'ストレージを利用できません','No audio file here':'ここに音声ファイルはありません','No audio file in this item':'この項目に音声ファイルはありません',
    // online
    'Find music online':'オンラインで音楽を探す','Internet Archive':'Internet Archive','Jamendo':'Jamendo','Creative Commons':'クリエイティブ・コモンズ','Netlabel (check item page)':'ネットレーベル(項目ページを確認)',
    'Only music offered for free download is listed (Creative Commons and similar). Keeping it on your phone for your own listening is fine. If you share or publish it, follow the licence shown on each song (many ask you to credit the artist).':'無料ダウンロードとして公開されている音楽のみ表示します(クリエイティブ・コモンズなど)。個人で聴くために端末へ保存するのは問題ありません。共有・公開する場合は、各曲に表示されたライセンスに従ってください(多くはアーティストのクレジット表記が必要です)。',
    ', paste it here. It stays on this phone only.':'を貼り付けてください。この端末内にのみ保存されます。','Paste your Jamendo key above, then type again':'上にJamendoのキーを貼り付けてから、もう一度入力してください','Key saved':'キーを保存しました',
    'Download…':'ダウンロード…','Devoloper7-gif/Collied-':'Devoloper7-gif/Collied-','devportal.jamendo.com':'devportal.jamendo.com','Rhythm':'Rhythm',
    // stats
    'No plays in this period.':'この期間の再生はありません。','Import a Rhythm backup in':'「',', or just play something.':'」でRhythmバックアップを読み込むか、何か再生してください。','Stopped: lrclib is not reachable.':'停止: lrclibに接続できません。','Stopped: no internet connection.':'停止: インターネットに接続されていません。','Stopping…':'停止中…','Backup':'バックアップ','Plays':'再生回数','Listening time':'再生時間','Different songs':'曲の種類',
    'Last 30 days':'過去30日間','Time of day':'時間帯','Where the plays came from':'再生の内訳','Top songs':'トップソング','Top artists':'トップアーティスト','Through the day':'一日の流れ','What you played':'再生した曲',
    'Nothing was played on this day.':'この日は再生がありません。','Pick a date':'日付を選択','First play':'最初の再生','Active days':'活動日数','Average per active day':'活動日あたりの平均','Average play length':'平均再生時間',
    'All-time plays':'通算再生回数','Total':'合計','Variety':'バラエティ','Streak':'連続日数','Current streak':'現在の連続日数','Longest streak':'最長連続日数','Top artist':'トップアーティスト','Top 3 artists':'上位3アーティスト',
    'Night plays (9 pm to 5 am)':'夜間の再生(午後9時〜午前5時)','Weekend plays':'週末の再生','Plays per song':'曲あたりの再生回数','Songs played once':'1回だけ再生した曲','Short average plays: you skip a lot or sample songs.':'平均再生時間が短め: スキップが多いか、曲をつまみ聴きしています。',
    'Top artist at this hour':'この時間帯のトップアーティスト','Around this hour':'この時間帯','Part of day':'時間帯','Time spent':'再生時間','First seen':'初めて再生','Last played':'最後に再生','First played':'最初に再生','History':'履歴','Days with them':'再生した日数','Open this day':'この日を開く',
    'Favourite day':'お気に入りの曜日','You usually play it':'よく再生する時間','You hear them mostly':'主に聴く時間','One song carries':'1曲が占める割合','Skipped early':'早めにスキップ','Different artists':'アーティストの種類','Your plays':'あなたの再生','Most replayed':'最多再生',
    'Your biggest days:':'再生が多かった日:','You are a night listener.':'あなたは夜型リスナーです。','You mostly listen in daylight.':'主に日中に聴いています。','Your listening is spread through the day.':'一日を通して満遍なく聴いています。',
    'You keep a tight rotation of favourites.':'お気に入りを集中的に繰り返し聴いています。','You explore: most songs get played once.':'探求型: ほとんどの曲を1回ずつ再生しています。','A balanced mix of favourites and new songs.':'お気に入りと新しい曲のバランスが取れています。','You usually let songs run.':'曲は最後まで流すことが多いです。',
    'Only the total is known for this song (from the imported backup). Detail appears as you play it here.':'この曲は合計のみが分かっています(読み込んだバックアップより)。ここで再生すると詳細が表示されます。',
    'Plays, last 7 days':'再生回数(過去7日間)','Played to the end':'最後まで再生','Average per play':'1回あたりの平均','Time listened':'再生時間','Last A-B:':'直近のA-B:',
    // days / parts
    'Sunday':'日曜日','Monday':'月曜日','Tuesday':'火曜日','Wednesday':'水曜日','Thursday':'木曜日','Friday':'金曜日','Saturday':'土曜日',
    'late night':'深夜','morning':'朝','afternoon':'午後','evening':'夕方','night':'夜','n/a':'該当なし',
    '12 am':'午前12時','12 pm':'午後12時','11 pm':'午後11時','today':'今日','30 days ago':'30日前','Today':'今日','Yesterday':'昨日',
    ' plays':'回再生',' play':'回再生','plays':'回再生',' d':'日','min':'分','semitones':'半音',
    // settings messages
    'Appearance reset':'デザインをリセットしました','Close the app and open it again to apply':'適用するには、アプリを閉じてもう一度開いてください',
    'Native player is on. Music is played by Android itself, so the notification keeps working while the page sleeps.':'ネイティブプレーヤーはオンです。音楽はAndroid自身が再生するため、ページがスリープしても通知は動き続けます。',
    'Native player is off here (web version or switched off).':'ネイティブプレーヤーはオフです(Web版、またはオフに設定)。',
    'Tile added to quick settings':'クイック設定にタイルを追加しました','Tile is already there':'タイルはすでに追加されています','Open the quick settings editor and drag Collied in':'クイック設定の編集画面を開き、Colliedをドラッグして追加してください',
    'Choose Allow so the glow can follow the music':'グローが音楽に合わせて動くよう「許可」を選んでください','Allow the microphone permission in Settings so the lyrics and the player wave can follow the music (nothing is recorded)':'歌詞とプレーヤーの波形が音楽に追従するよう、設定でマイクの権限を許可してください(録音はされません)',
    'Media plugin not reachable. See Backup > Media notification.':'メディアプラグインに接続できません。「バックアップ > メディア通知」をご確認ください。','MediaControl is not on Capacitor.Plugins':'MediaControlがCapacitor.Pluginsにありません','Play a song first, then check again.':'先に曲を再生してから、もう一度確認してください。','Play a song first.':'先に曲を再生してください。',
    'Plugin: reachable':'プラグイン: 接続OK','Plugin: NOT reachable':'プラグイン: 接続できません',
    'Install app ':'アプリをインストール','Ready: tap Install to add Collied to your home screen.':'準備完了: 「インストール」をタップするとColliedをホーム画面に追加できます。','Collied installed':'Colliedをインストールしました','Collied is running as an installed app.':'Colliedはインストール済みアプリとして動作しています。',
    'Chrome has not offered the install yet. Open the Chrome menu (three dots) and look for Install app or Add to Home screen. If it is missing, an older app on the same localhost address may already be installed: remove it, close Chrome fully, then open this page again.':'Chromeからまだインストールの案内が出ていません。Chromeのメニュー(3点)から「アプリをインストール」または「ホーム画面に追加」を探してください。見つからない場合は、同じlocalhostアドレスの古いアプリが入っている可能性があります。削除してChromeを完全に閉じ、もう一度このページを開いてください。',
    'Import a Rhythm backup first.':'先にRhythmバックアップを読み込んでください。','That file is not valid JSON.':'そのファイルは有効なJSONではありません。','This is not a Rhythm backup.':'これはRhythmのバックアップではありません。','This is not a Collied backup.':'これはColliedのバックアップではありません。',
    'Backup saved. Your song files are not inside it.':'バックアップを保存しました。曲ファイルは含まれません。','Restored. Reloading…':'復元しました。再読み込み中…','No backup imported yet.':'バックアップはまだ読み込まれていません。',
    'Restore this backup? Playlists, likes, plays and settings in the file replace the ones on this phone.':'このバックアップを復元しますか? ファイル内のプレイリスト・いいね・再生記録・設定が、この端末のものと置き換わります。',
    'Remove all songs from Collied? Stats, playlists and favourites stay.':'Colliedからすべての曲を削除しますか? 統計・プレイリスト・お気に入りは残ります。',
    'Delete every play recorded in Collied? Imported Rhythm stats stay.':'Colliedに記録されたすべての再生を削除しますか? 読み込んだRhythmの統計は残ります。',
    'Could not check. Are you online?':'確認できませんでした。オンラインですか?','Open the downloaded file to install over this app. Your songs and stats stay.':'ダウンロードしたファイルを開いて、このアプリに上書きインストールしてください。曲と統計は残ります。',
    'Set the repo first, like yourname/collied':'先にリポジトリを設定してください(例: yourname/collied)','GitHub repo, like yourname/collied':'GitHubリポジトリ(例: yourname/collied)','Not saved. Write it like yourname/collied':'保存されませんでした。yourname/collied の形式で入力してください',
    'Something went wrong: ':'問題が発生しました: ','Storage full or blocked: ':'ストレージがいっぱいかブロックされています: ',
    'Adding to your library…':'ライブラリに追加中…','Delete "':'削除 "','Remove "':'削除 "',
    'Changes every screen at once. Song names, artists and lyrics stay as they are.':'すべての画面が一度に切り替わります。曲名・アーティスト名・歌詞はそのままです。',
    'Frosted glass':'フロストガラス','Dynamic':'ダイナミック','Slowed + Reverb':'スロード + リバーブ','Slowed + Reverb on':'スロード + リバーブ オン','Slowed + Reverb off':'スロード + リバーブ オフ','Slowed':'スロード','Super Slowed':'超スロード','Nightcore':'ナイトコア','Listening DNA':'リスニングDNA','Export Recap PNG':'リキャップPNG保存','Recap card saved':'リキャップ画像を保存しました','Chronotype':'時間帯タイプ','Top-5 loyalty':'上位5曲の集中度','Peak hour':'ピーク時間','Top obsession':'一番聴いた曲','Night Owl':'夜型','Early Bird':'朝型','All-Day Listener':'バランス型','Explorer':'探求型','Lime':'ライム','Violet':'バイオレット','Pink':'ピンク','Cyan':'シアン','Orange':'オレンジ','White':'ホワイト',
    'Serif':'セリフ','Mono':'等幅','Condensed':'コンデンス',
    'Playback stops in':'再生停止まで','A to B':'A 〜 B','File':'ファイル','Songs played 10+ times':'10回以上再生した曲',
    'Time-based details appear after you play songs in this app.':'時間に関する詳細は、このアプリで曲を再生すると表示されます。','You do not play music at this hour.':'この時間帯には音楽を再生していません。',
    'no (this is the browser version, no system notification here)':'いいえ(ブラウザ版のため、システム通知はありません)',
    'Circle to dim':'円を描いて暗くする','Draw a circle on the cover: clockwise dims the screen, anticlockwise brings it back':'カバー上で円を描きます。時計回りで画面が暗くなり、反時計回りで元に戻ります',
    'Circle size':'円の大きさ','Easy':'小さめ','Normal':'標準','How far you turn your finger before the screen dims. The Back button also leaves the dimmed screen.':'画面が暗くなるまでに指を回す量です。戻るボタンでも暗い画面から戻れます。',
    'Wide':'ワイド','Wide (beta) makes the stereo picture wider while the bass below 150 Hz stays centred and mono. Best with headphones. If your phone has its own Spatial audio, keep only one of them on.':'ワイド(ベータ)はステレオの広がりを大きくします。150Hz未満の低音は中央のモノラルのままです。ヘッドホン向けです。端末に独自の空間オーディオがある場合は、どちらか一方だけをオンにしてください。','Wide works in the installed app.':'ワイドはインストール版アプリで使えます。',
    'Previous restarts the song':'前へで曲を頭から再生','After 3 seconds, Previous goes to the start of the song first. Turn off to always go to the last song':'3秒を過ぎると、「前へ」はまず曲の最初に戻ります。オフにすると常に前の曲へ移動します',
    'Show play counts':'再生回数を表示','The small 12x under each song in the list':'リストの各曲の下にある小さな「12x」','Repair display':'表示を修復','Display repaired':'表示を修復しました',
    'Play from original files':'元のファイルから再生','Songs from this folder are not copied into Collied (saves space)':'このフォルダの曲はColliedにコピーされません（容量を節約）','Free up space (use original files)':'容量を空ける（元のファイルを使う）','If you move, rename or delete an original file, that song cannot play. Songs added with the Add button or "Open with" are still copied into Collied.':'元のファイルを移動・名前変更・削除すると、その曲は再生できなくなります。「追加」ボタンや「別のアプリで開く」で追加した曲は、これまでどおりColliedにコピーされます。','Stored':'保存場所','Inside Collied':'Collied内','Original file (not copied)':'元のファイル（コピーなし）','Checking…':'確認中…','Nothing to free: no stored song matches a file in the folder':'空ける曲がありません：フォルダ内のファイルと一致する保存済みの曲がありません','Could not switch any song':'切り替えできた曲はありません','Could not check the folder':'フォルダを確認できませんでした','Original file not found. Moved or deleted? Choose the music folder again in Settings > Library.':'元のファイルが見つかりません。移動または削除しましたか？設定 > ライブラリでミュージックフォルダをもう一度選んでください。',
    'Music folder':'ミュージックフォルダ','Pick a folder. New songs you put in it are added every time you open Collied.':'フォルダを選ぶと、Colliedを開くたびに、そこへ入れた新しい曲が追加されます。','Choose music folder':'フォルダを選ぶ','Scan on every app open':'アプリを開くたびにスキャン','Also when you come back to the app':'アプリに戻ったときにも実行','Scan now':'今すぐスキャン','Stop watching this folder':'このフォルダの監視を停止',
    'Folder scan works in the installed Android app.':'フォルダのスキャンはインストール済みのAndroidアプリで使えます。','Choose the folder again':'フォルダをもう一度選んでください','Scanning folder…':'フォルダをスキャン中…','No new songs':'新しい曲はありません','Could not scan the folder':'フォルダをスキャンできませんでした','Could not open the folder picker':'フォルダ選択を開けませんでした','Stop watching this folder? Songs already added stay.':'このフォルダの監視を停止しますか？追加済みの曲は残ります。','Folder removed':'フォルダを解除しました','Could not add this file':'このファイルを追加できませんでした','Could not open this file':'このファイルを開けませんでした',
    'Advanced':'詳細設定','Lyrics editor':'歌詞エディタ','Edit lyrics of a song…':'曲の歌詞を編集…','Edit lyrics of the playing song':'再生中の曲の歌詞を編集','Edit lyrics…':'歌詞を編集…','Edit, add or delete every line and fix its time. Play the song, tap Stamp when a line starts, and Collied writes the time. Your edited lyrics are used first and online lookup never replaces them.':'各行の編集・追加・削除と時間の修正ができます。曲を再生し、行が始まったら「スタンプ」を押すと、Colliedが時間を書き込みます。編集した歌詞が優先され、オンライン検索で上書きされることはありません。',
    'How to sync?':'同期のやり方は?','Play the song. Tap Stamp the moment the next line starts.':'曲を再生し、次の行が始まった瞬間にスタンプを押します。','Press play, then tap Stamp when the line starts':'再生してから、行が始まったらスタンプを押します','How to match lyrics to time (User manual)':'歌詞を時間に合わせる方法(ユーザーマニュアル)','User manual':'ユーザーマニュアル','Open user manual':'ユーザーマニュアルを開く','Bangla, Hindi, English, Russian, Japanese, French, Spanish, Traditional Chinese.':'ベンガル語、ヒンディー語、英語、ロシア語、日本語、フランス語、スペイン語、繁体字中国語。',
    'Keep playing in the background':'バックグラウンドで再生を続ける','Allow background use (battery)':'バックグラウンド使用を許可(バッテリー)','Works in the installed Android app.':'インストールしたAndroidアプリで動作します。','Could not open the battery settings':'バッテリー設定を開けませんでした',
    "Some phones close music apps to save battery. In the installed app this opens the phone's battery list: set Collied to Unrestricted. Also lock Collied in the recent apps list.":'一部の端末ではバッテリー節約のために音楽アプリが閉じられます。インストールしたアプリでは端末のバッテリー一覧が開くので、Colliedを「制限なし」にしてください。最近使ったアプリ一覧でもColliedをロックしてください。',
    'Collied is already free from the battery limit. If it still closes, also lock it in the recent apps list and allow Autostart.':'Colliedはすでにバッテリー制限の対象外です。それでも閉じる場合は、最近使ったアプリ一覧でロックし、自動起動を許可してください。',
    "Some phones close music apps to save battery. Tap the button, find Collied and set it to Unrestricted or Don't optimise. Also lock Collied in the recent apps list.":'一部の端末ではバッテリー節約のために音楽アプリが閉じられます。ボタンを押してColliedを探し、「制限なし」または「最適化しない」にしてください。最近使ったアプリ一覧でもColliedをロックしてください。',
    'Choose a song':'曲を選択','Search songs':'曲を検索','synced':'同期あり','text only':'テキストのみ','no lyrics':'歌詞なし','Save':'保存','Undo':'元に戻す','Sync mode':'同期モード','Shift times':'時間をずらす','Spread evenly':'均等に配置','Sort by time':'時間順に並べ替え','Paste text':'テキストを貼り付け','Fetch online':'オンラインで取得','Copy as .lrc':'.lrcとしてコピー','Follow':'追従','Lyric line':'歌詞の行','Next line':'次の行','Stamp':'スタンプ',
    'Line time':'行の時間','Set':'設定','Set to now':'今の位置に設定','Clear time':'時間を消去','Play from here':'ここから再生','All lines':'すべての行','From this line on':'この行以降','Done':'完了','Line options':'行のオプション','Fine tune time…':'時間を微調整…','Shift this and later lines…':'この行以降をずらす…','Add line above':'上に行を追加','Add line below':'下に行を追加','Duplicate line':'行を複製','Delete line':'行を削除','Play from this line':'この行から再生','Set time to now':'今の位置を時間に設定','This line has no time yet':'この行にはまだ時間がありません',
    'Replace all lines':'すべての行を置き換え','Add at end':'末尾に追加','Paste lyrics here. Lines starting with [mm:ss.xx] keep their time.':'ここに歌詞を貼り付けます。[mm:ss.xx]で始まる行は時間が保持されます。','Moves lines by this much. Minus = earlier, plus = later.':'行をこの分だけ動かします。マイナスは早く、プラスは遅くなります。','Nothing to add':'追加するものがありません','Use m:ss.xx, for example 1:23.40':'m:ss.xx の形式で入力してください(例 1:23.40)',
    'Add a line':'行を追加','No lyrics yet. Paste the text, add a line or fetch it online.':'歌詞はまだありません。テキストを貼り付けるか、行を追加するか、オンラインで取得してください。','Sorted by time':'時間順に並べ替えました','Every line already has a time':'すべての行に時間があります','Lyrics saved':'歌詞を保存しました','Could not save':'保存できませんでした','Loaded - Save to keep it':'読み込みました。保存すると確定します','Nothing found online':'オンラインで見つかりませんでした','Searching lrclib…':'lrclibを検索中…','Copied':'コピーしました','Could not copy':'コピーできませんでした','Song not found':'曲が見つかりません','Play a song first':'先に曲を再生してください',
    'Discard your changes?':'変更を破棄しますか？','Replace your edited lyrics with the online ones?':'編集した歌詞をオンラインの歌詞で置き換えますか？','Replace the lines in the editor with the online lyrics? (You can Undo.)':'エディタの行をオンラインの歌詞で置き換えますか？(元に戻せます)','Nothing found.':'見つかりませんでした。','Position':'位置','Line time':'行の時間','Play or pause':'再生/一時停止',
    'Spatial audio':'空間オーディオ','Stereo':'ステレオ','Spatial':'空間','Sound comes from your left and right ear only.':'音は左右の耳からだけ聞こえます。','Sound surrounds you in 360 degrees. The bass stays in the centre.':'音があなたを360度包み込みます。低音は中央のままです。',
    'Spatial audio here is a wide-stereo effect made by Collied. The bass below 150 Hz stays in the centre; voices and instruments spread around you. Best with headphones. It does not follow your head. If your phone has its own Spatial audio, keep only one of them on.':'ここでの空間オーディオは、Colliedが作るワイドステレオ効果です。150Hz未満の低音は中央に残り、声や楽器があなたの周りに広がります。ヘッドホン向けで、頭の動きには追従しません。端末に独自の空間オーディオがある場合は、どちらか一方だけをオンにしてください。',
    // misc
    'Collied':'Collied','Content-Type':'Content-Type','None ':'なし'
  };

  // ---------- patterns (text with numbers / names) ----------
  var DOWS = {Sunday:'日曜日',Monday:'月曜日',Tuesday:'火曜日',Wednesday:'水曜日',Thursday:'木曜日',Friday:'金曜日',Saturday:'土曜日'};
  var PARTS = {'late night':'深夜','morning':'朝','afternoon':'午後','evening':'夕方','night':'夜'};
  function ap(h, m){ h = +h; return (m === 'am' ? '午前' : '午後') + h + '時'; }
  var YN = {yes:'はい', no:'いいえ', NO:'いいえ', none:'なし', '-':'-'};
  var P = [
    [/^Result: about (\S+), about (\d+) MB\.$/, function(a, t, m){ return '結果: 約' + t + '、約' + m + ' MB。'; }],
    [/^Too long: (\S+)\. The limit is (\S+)\. Use the Start and Use boxes to take a shorter part\.$/, function(a, t, l){ return '長すぎます: ' + t + '。上限は' + l + 'です。「開始」と「使う長さ」で短い部分を選んでください。'; }],
    [/^Could not make the remix: (.*)\. Try shorter parts\.$/, function(a, e){ return 'リミックスを作れませんでした: ' + e + '。もっと短い部分で試してください。'; }],
    [/^Plays \(time covers (\d+)\)$/, function(a, n){ return '再生回数(時間は' + n + '回分)'; }],
    [/^Plays counts every play, but time and average use only the (\d+) plays that have a history entry\. (.*)$/, function(a, n, rest){ return '再生回数はすべての再生を数えますが、時間と平均は履歴のある' + n + '回分のみです。' + (window.I18N.t(rest)); }],
    [/^(\d+) lines · (\d+) with time$/, function(a, n, t){ return n + '行 · ' + t + '行に時間あり'; }],
    [/^(\d+) lines need a time$/, function(a, n){ return n + '行に時間が必要'; }],
    [/^(\d+) out of order$/, function(a, n){ return n + '行が順番違い'; }],
    [/^Lead ([\d.]+) s$/, function(a, n){ return '先行 ' + n + '秒'; }],
    [/^(\d+) lines spaced$/, function(a, n){ return n + '行を配置しました'; }],
    [/^(\d+) lines have no time and will not show in the synced view\. Save anyway\?$/, function(a, n){ return n + '行に時間がないため、同期表示には出ません。保存しますか？'; }],
    [/^Folder: (.+?)( - permission lost, choose it again)?(?: · (.+))?$/, function(a, n, lost, ex){ var e = ''; if (ex){ var m; if ((m = /^(\d+) songs, nothing new$/.exec(ex))) e = ' · ' + m[1] + '曲、新しい曲なし'; else if ((m = /^(\d+) new added$/.exec(ex))) e = ' · 新しく' + m[1] + '曲を追加'; else e = ' · ' + ex; } return 'フォルダ: ' + n + (lost ? ' - 権限が失われました。もう一度選んでください' : '') + e; }],
    [/^Opening (.+)…$/, function(a, n){ return n + ' を開いています…'; }],
    [/^(.+) · (\d+) plays$/, function(a, x, n){ return (one(x) || x) + ' · ' + n + '回再生'; }],
    [/^(\d+) days?$/, function(a, n){ return n + '日'; }],
    [/^(\d+) \((\d+%)\)$/, function(a, n, p){ return n + '曲(' + p + ')'; }],
    [/^(\d+:\d\d) left$/, function(a, t){ return '残り ' + t; }],
    [/^(\d+) songs?$/, function(a, n){ return n + '曲'; }],
    [/^(.+) · (\d+) songs?$/, function(a, s, n){ return s + ' · ' + n + '曲'; }],
    [/^(\d+) of (\d+) songs on this phone( · from Rhythm)?$/, function(a, h, n, r){ return n + '曲中' + h + '曲がこの端末にあります' + (r ? ' · Rhythmより' : ''); }],
    [/^(\d+) min$/, function(a, n){ return n + '分'; }],
    [/^(\d+) h (\d+) (?:m|min)$/, function(a, h, m){ return h + '時間' + m + '分'; }],
    [/^([\d.,]+) h$/, function(a, n){ return n + '時間'; }],
    [/^(\d+) d$/, function(a, n){ return n + '日'; }],
    [/^Sleep in (\d+) min$/, function(a, n){ return n + '分後にスリープ'; }],
    [/^Pitch ([+\-−]?[\d.]+) semitones$/, function(a, n){ return 'ピッチ ' + n + ' 半音'; }],
    [/^([+\-−]?[\d.]+) semitones$/, function(a, n){ return n + ' 半音'; }],
    [/^Pitch (.+)$/, function(a, n){ return 'ピッチ ' + n; }],
    [/^Lyrics offset ([+\-−]?[\d.]+) s$/, function(a, n){ return '歌詞のずれ ' + n + '秒'; }],
    [/^peak (\d+)\/day$/, function(a, n){ return 'ピーク ' + n + '回/日'; }],
    [/^you listen most around (\d+) (am|pm)$/, function(a, h, m){ return ap(h, m) + 'ごろに最も聴いています'; }],
    [/^(\d+) (am|pm)$/, function(a, h, m){ return ap(h, m); }],
    [/^(\d+):(\d\d) (am|pm)$/, function(a, h, mi, m){ return (m === 'am' ? '午前' : '午後') + h + ':' + mi; }],
    [/^(late night|morning|afternoon|evening|night) \((\d+) (am|pm)\)$/, function(a, p, h, m){ return PARTS[p] + '(' + ap(h, m) + ')'; }],
    [/^First play · last (\d+):(\d\d) (am|pm)$/, function(a, h, mi, m){ return '最初の再生 · 最後 ' + (m === 'am' ? '午前' : '午後') + h + ':' + mi; }],
    [/^Streak \(all time\) · (\d+) active days( here)?$/, function(a, n, here){ return '連続(通算) · 活動' + n + '日' + (here ? '(この期間)' : ''); }],
    [/^Rhythm ([\d,.\s]+) · Collied ([\d,.\s]+)$/, function(a, r, c){ return 'Rhythm ' + r + ' · Collied ' + c; }],
    [/^(\d+) \((\d+%) of all\)$/, function(a, n, p){ return n + '回(全体の' + p + ')'; }],
    [/^(\d+) \((\d+%) of detailed plays\)$/, function(a, n, p){ return n + '回(詳細記録の' + p + ')'; }],
    [/^(\d+%) of plays$/, function(a, p){ return '再生の' + p; }],
    [/^(\d+%) of their plays$/, function(a, p){ return 'その曲が再生の' + p; }],
    [/^(\d+) of (\d+) \((\d+%)\)$/, function(a, s, n, p){ return n + '回中' + s + '回(' + p + ')'; }],
    [/^You played (\d+) detailed plays on (\w+)s in total\.$/, function(a, n, d){ return (DOWS[d] || d) + 'に合計' + n + '回の詳細な再生があります。'; }],
    [/^(Today|Yesterday) · (.+)$/, function(a, w, s){ return (w === 'Today' ? '今日' : '昨日') + ' · ' + s; }],
    [/^Start point: (.+) \(tap to clear\)$/, function(a, t){ return '開始位置: ' + t + '(タップで解除)'; }],
    [/^Start this song from here \((.+)\)$/, function(a, t){ return 'この曲をここから始める(' + t + ')'; }],
    [/^Will start at (.+)$/, function(a, t){ return t + 'から始まります'; }],
    [/^Last A-B: (.+?)( - (.+)| \(A only\))$/, function(a, x, rest, y){ return '直近のA-B: ' + x + (y ? ' - ' + y : '(Aのみ)'); }],
    [/^Most replayed: (.+) · (\d+)$/, function(a, t, n){ return '最多再生: ' + t + ' · ' + n + '回'; }],
    [/^More about (.+)$/, function(a, n){ return n + ' についてもっと見る'; }],
    [/^Song (\S+)$/, function(a, n){ return '曲 ' + n; }],
    [/^Added to (.+)$/, function(a, n){ return n + ' に追加しました'; }],
    [/^Saved to (.+)$/, function(a, n){ return n + ' に保存しました'; }],
    [/^Removed (\d+) missing songs$/, function(a, n){ return '見つからない' + n + '曲を削除しました'; }],
    [/^(\d+) songs could not be found in "(.+)"\. Removing them keeps your stats\.$/, function(a, n, f){ return '「' + f + '」内で' + n + '曲が見つかりませんでした。削除しても統計は残ります。'; }],
    [/^Added (\d+)(?: · (\d+) covers)?(?: · (\d+) matched with Rhythm)?$/, function(a, n, c, m){ return n + '曲を追加しました' + (c ? ' · カバー' + c + '件' : '') + (m ? ' · Rhythmと' + m + '曲を照合' : ''); }],
    [/^Adding (\d+) \/ (\d+)…$/, function(a, i, n){ return '追加中 ' + i + ' / ' + n + '…'; }],
    [/^Downloading (\d+) \/ (\d+)…$/, function(a, i, n){ return 'ダウンロード中 ' + i + ' / ' + n + '…'; }],
    [/^Done: (\d+) songs? added$/, function(a, n){ return '完了: ' + n + '曲を追加しました'; }],
    [/^Failed: (.*)$/, function(a, m){ return '失敗: ' + m; }],
    [/^Imported: (\d+) songs matched · (\d+) playlists · (\d+) favourites$/, function(a, n, p, f){ return '読み込み完了: ' + n + '曲を照合 · プレイリスト' + p + '件 · お気に入り' + f + '件'; }],
    [/^Exported with (\d+) Collied plays\.$/, function(a, n){ return 'Colliedの再生' + n + '件を含めて書き出しました。'; }],
    [/^(\d+) songs matched\.$/, function(a, n){ return n + '曲を照合しました。'; }],
    [/^(\d+) lyric files saved$/, function(a, n){ return '歌詞ファイル' + n + '件を保存しました'; }],
    [/^Lyric files: (\d+) matched(?:, (\d+) not matched \(the file name must match the song file name\))?\.$/, function(a, ok, miss){ return '歌詞ファイル: ' + ok + '件を照合' + (miss ? '、' + miss + '件は不一致(ファイル名を曲ファイル名と同じにしてください)' : '') + '。'; }],
    [/^Looking online: (\d+) \/ (\d+) \((\d+) covers, (\d+) lyrics found\)$/, function(a, i, n, c, l){ return 'オンライン検索中: ' + i + ' / ' + n + '(カバー' + c + '件、歌詞' + l + '件を発見)'; }],
    [/^Checking song files: (\d+) \/ (\d+)$/, function(a, i, n){ return '曲ファイルを確認中: ' + i + ' / ' + n; }],
    [/^(Stopped\. |Stopped: lrclib is not reachable\. |Stopped: no internet connection\. |Offline: online lookup skipped\. |Online features are off\. |Done\. )?Covers: (\d+) from song files, (\d+) online\. Lyrics: (\d+) from song files, (\d+) online\.(?: (\d+) songs still have no cover\.)?$/, function(a, pre, c1, c2, l1, l2, miss){
      var p = !pre ? '' : /^Stopped\. /.test(pre) ? '停止しました。' : /lrclib/.test(pre) ? '停止: lrclibに接続できません。' : /internet/.test(pre) ? '停止: インターネットに接続されていません。' : /Offline/.test(pre) ? 'オフライン: オンライン検索をスキップしました。' : /Online features/.test(pre) ? 'オンライン機能はオフです。' : '完了。';
      return p + 'カバー: 曲ファイルから' + c1 + '件、オンラインで' + c2 + '件。歌詞: 曲ファイルから' + l1 + '件、オンラインで' + l2 + '件。' + (miss ? miss + '曲はまだカバーがありません。' : ''); }],
    [/^Collied uses about (\d+) MB inside the app\. On Android the player keeps one more copy of every song, so the real size is close to double\.$/, function(a, n){ return 'Colliedはアプリ内で約' + n + ' MBを使用しています。Androidではプレーヤーが各曲のコピーをもう1つ保持するため、実際のサイズは約2倍です。'; }],
    [/^New version (.+) is out \(you have (.+)\)\.$/, function(a, v, c){ return '新しいバージョン ' + v + ' が公開されています(現在 ' + c + ')。'; }],
    [/^You are on the latest version \((.+)\)\.$/, function(a, v){ return '最新バージョンです(' + v + ')。'; }],
    [/^No release found in (.+) yet\.$/, function(a, r){ return r + ' にはまだリリースがありません。'; }],
    [/^Repo saved: (.+)$/, function(a, r){ return 'リポジトリを保存しました: ' + r; }],
    [/^Collied (.+) · personal use · everything stays on this phone\.$/, function(a, v){ return 'Collied ' + v + ' · 個人利用 · すべてのデータはこの端末内に保存されます。'; }],
    [/^Rhythm backup from (.+?) · ([\d,.\s]+) plays · Collied added (\d+) · (\d+)\/(\d+) songs matched$/, function(a, d, p, c, m, n){ return 'Rhythmバックアップ(' + d + ') · 再生' + p + '回 · Collied追加分' + c + ' · ' + n + '曲中' + m + '曲を照合'; }],
    [/^Licence: (.+)$/, function(a, l){ return 'ライセンス: ' + l; }],
    [/^Remove "(.*)" from Collied\? \(Your stats stay\.\)$/, function(a, t){ return '「' + t + '」をColliedから削除しますか?(統計は残ります)'; }],
    [/^Delete "(.*)"\? Songs stay in your library\.$/, function(a, t){ return '「' + t + '」を削除しますか?(曲はライブラリに残ります)'; }],
    [/^Media notification problem: (.+)\. See Backup > Media notification\.$/, function(a, m){ return 'メディア通知の問題: ' + m + '。「バックアップ > メディア通知」をご確認ください。'; }],
    [/^Plugin: NOT reachable (.*)$/, function(a, m){ return 'プラグイン: 接続できません ' + m; }],
    [/^Android: (.+?) \| notifications allowed: (yes|NO)$/, function(a, s, y){ return 'Android: ' + s + ' | 通知の許可: ' + YN[y]; }],
    [/^Channel importance: (.+?) \(0 = blocked\)$/, function(a, c){ return 'チャンネルの重要度: ' + c + '(0 = ブロック)'; }],
    [/^Updates received: (.+?) \| service running: (yes|NO) \| refreshes: (.+)$/, function(a, u, s, r){ return '受信した更新: ' + u + ' | サービス稼働中: ' + YN[s] + ' | 更新回数: ' + r; }],
    [/^Notification posted: (.+?) \| cover in it: (yes|no)$/, function(a, p, c){ return '通知を表示: ' + (YN[p] || p) + ' | カバー付き: ' + YN[c]; }],
    [/^Headset keys received: (.+?) \| sent to the app: (.+)$/, function(a, k, s){ return 'ヘッドセットキーの受信: ' + k + ' | アプリへ送信: ' + s; }],
    [/^Player: (native \(ExoPlayer\)|web audio)(.*)$/, function(a, p, r){ return 'プレーヤー: ' + (p === 'web audio' ? 'Webオーディオ' : 'ネイティブ(ExoPlayer)') + r; }],
    [/^Last button from notification: (.+?) \| handled by the app: (.+)$/, function(a, l, h){ return '通知からの最後のボタン: ' + (l === 'none' ? 'なし' : l) + ' | アプリの処理: ' + (h === 'none' ? 'なし' : h); }],
    [/^Native error: (.+)$/, function(a, m){ return 'ネイティブエラー: ' + m; }],
    [/^Plugin call failed: (.+)$/, function(a, m){ return 'プラグイン呼び出しに失敗: ' + m; }],
    [/^App error: (.+)$/, function(a, m){ return 'アプリエラー: ' + m; }],
    [/^Native app: (.+)$/, function(a, m){ return 'ネイティブアプリ: ' + m; }],
    [/^Native error: (.+)$/, function(a, m){ return 'ネイティブエラー: ' + m; }],
  ];

  // ---------- engine ----------
  function ws(s){ var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s); return m; }
  function one(core){
    if (Object.prototype.hasOwnProperty.call(D, core)) return D[core];
    for (var i = 0; i < P.length; i++){ var m = P[i][0].exec(core); if (m) return P[i][1].apply(null, m); }
    return null;
  }
  function tr(s){
    if (lang !== 'ja' || !s) return s;
    var m = ws(s); if (!m[2]) return s;
    var r = one(m[2]); if (r !== null) return m[1] + r + m[3];
    // multi-line / ' | ' lists: translate each part
    if (m[2].indexOf('\n') > -1 || m[2].indexOf(' | ') > -1){
      var changed = false, out = m[2].split('\n').map(function(line){
        var x = one(line.trim()); if (x !== null){ changed = true; return line.replace(line.trim(), x); }
        if (line.indexOf(' | ') > -1){ var segs = line.split(' | ').map(function(sg){ var y = one(sg.trim()); if (y !== null){ changed = true; return y; } return sg; }); return segs.join(' | '); }
        return line;
      });
      if (changed) return m[1] + out.join('\n') + m[3];
    }
    // sentences joined by a space ("Done. Covers: ..." etc.) are covered by patterns; unknown text stays English
    return s;
  }

  var SKIPTAG = { SCRIPT:1, STYLE:1, TEXTAREA:1, CANVAS:1, INPUT:1 };
  // user data that must never be translated: song/artist names in rows and players, lyric lines
  var NOI = '.rt,#lyr p,#m-title,#m-artist,#f-title,#f-artist,[data-noi18n]';
  function skipEl(el){
    if (!el || el.nodeType !== 1) return false;
    if (SKIPTAG[el.nodeName]) return true;
    try { if (el.closest(NOI)) return true; } catch (e) {}
    return false;
  }
  var TXT = new WeakMap(), ATT = new WeakMap();
  var ATTRS = ['aria-label', 'title', 'placeholder'];

  function doText(node){
    var el = node.parentNode; if (!el || skipEl(el)) return;
    var v = node.nodeValue, r = TXT.get(node);
    if (r && v === r.out) return;                       // our own write
    r = { src: v, out: null }; TXT.set(node, r);
    if (lang !== 'ja') return;
    var o = tr(v); if (o !== v){ r.out = o; node.nodeValue = o; }
  }
  function doAttr(el){
    if (!el.getAttribute) return;
    try { if (el.closest('[data-noi18n]')) return; } catch (e) {}
    var rec = ATT.get(el); if (!rec){ rec = {}; ATT.set(el, rec); }
    ATTRS.forEach(function(a){
      if (!el.hasAttribute(a)) return;
      var v = el.getAttribute(a), r = rec[a];
      if (r && v === r.out) return;
      r = { src: v, out: null }; rec[a] = r;
      if (lang !== 'ja') return;
      var o = tr(v); if (o !== v){ r.out = o; el.setAttribute(a, o); }
    });
  }
  function walk(root){
    if (!root) return;
    if (root.nodeType === 3){ doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1){ if (skipEl(root)) return; doAttr(root); }
    var w = document.createTreeWalker(root, 1 | 4, null), n;
    while ((n = w.nextNode())){ if (n.nodeType === 3) doText(n); else doAttr(n); }
  }
  function restore(root){
    var w = document.createTreeWalker(root, 1 | 4, null), n;
    while ((n = w.nextNode())){
      if (n.nodeType === 3){ var r = TXT.get(n); if (r && r.out !== null && n.nodeValue === r.out){ n.nodeValue = r.src; r.out = null; } }
      else { var rec = ATT.get(n); if (rec) ATTRS.forEach(function(a){ var q = rec[a]; if (q && q.out !== null && n.getAttribute(a) === q.out){ n.setAttribute(a, q.src); q.out = null; } }); }
    }
  }

  var mo = null;
  function stop(){ if (mo){ mo.disconnect(); mo = null; } }
  function start(){
    if (mo) return;
    mo = new MutationObserver(function(list){
      list.forEach(function(m){
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doAttr(m.target);
        else m.addedNodes.forEach(function(n){ walk(n); });
      });
    });
    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  // native dialogs
  var _confirm = window.confirm.bind(window);
  window.confirm = function(m){ return _confirm(tr(String(m))); };
  var _alert = window.alert && window.alert.bind(window);
  if (_alert) window.alert = function(m){ return _alert(tr(String(m))); };

  function setLang(l){
    l = l === 'ja' ? 'ja' : 'en';
    if (l === lang && TXT) { paintPick(); return; }
    lang = l;
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    document.documentElement.lang = lang;
    if (lang === 'ja'){ start(); walk(document.body); } else { restore(document.body); stop(); }
    document.title = lang === 'ja' ? 'Collied' : 'Collied';
    paintPick();
    try { window.dispatchEvent(new CustomEvent('collied-lang', { detail: lang })); } catch (e) {}
  }
  function paintPick(){
    var box = document.getElementById('t-lang'); if (!box) return;
    box.querySelectorAll('button').forEach(function(b){ b.classList.toggle('on', b.dataset.l === lang); });
  }

  window.I18N = { get lang(){ return lang; }, set: setLang, t: tr, D: D, P: P };
  window.LOC = function(){ return lang === 'ja' ? 'ja-JP' : undefined; };

  document.documentElement.lang = lang;
  function init(){
    if (lang === 'ja'){ start(); walk(document.body); }
    var box = document.getElementById('t-lang');
    if (box){ box.querySelectorAll('button').forEach(function(b){ b.addEventListener('click', function(){ setLang(b.dataset.l); }); }); paintPick(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
