<!-- eslint-disable @intlify/vue-i18n/no-dynamic-keys -->
<template>
  <FtSettingsSection
    :title="$t('SKUI.Title')"
  >
    <div class="skuiPage">
      <!-- the jump index: a chip per section; tap jumps, long-press drags to reorder -->
      <SkuiSectionIndex />

      <!--
        App language: the first section of the default order, and so the first chip
        (black-yellow-theme, "App language"). One row, which opens the picker; the value it
        sets is upstream's own locale setting, which Settings › General sets too.
      -->
      <SkuiFoldSection
        section-key="language"
        :title="$t('SKUI.Language.Section')"
      >
        <div class="skuiPillRow skuiIndent1">
          <button
            class="skuiPill skuiPillMain skuiPillOpens"
            type="button"
            @click="languageDialogOpen = true"
          >
            <FontAwesomeIcon
              :icon="['fas', 'globe']"
              class="skuiRowIcon skuiRole-view"
            />
            <span class="skuiPillLabel">{{ $t('SKUI.Language.Row', { language: languageLabel }) }}</span>
          </button>
          <span class="skuiEntrySummary skuiPillSummary">
            {{ $t('SKUI.Language.Description') }}
          </span>
        </div>
      </SkuiFoldSection>
      <SkuiLanguageDialog
        v-if="languageDialogOpen"
        @close="languageDialogOpen = false"
      />

      <!--
        Export / Import comes first, as its own separated section — the sister-app
        convention (白い熊 考直's UI page). The two automation rows belong INSIDE it,
        directly below the export rows, so backup lives in one place in every app.
      -->
      <SkuiFoldSection
        v-if="IS_ANDROID"
        section-key="backup"
        :title="$t('SKUI.Backup.Export / Import')"
      >
        <div class="skuiPillRow skuiIndent1">
          <button
            class="skuiPill skuiPillMain skuiPillOpens"
            type="button"
            @click="panelOpen = true"
          >
            <FontAwesomeIcon
              :icon="['fas', 'file-export']"
              class="skuiRowIcon skuiRole-share"
            />
            <span class="skuiPillLabel">{{ $t('SKUI.Backup.Export / Import…') }}</span>
          </button>
          <span
            class="skuiEntrySummary skuiPillSummary"
            :class="{ skuiWarn: backupDirectoryName === null }"
          >
            {{ backupDirectoryName ?? $t('SKUI.Backup.No backup directory set') }}
          </span>
        </div>
        <label class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'robot']"
            class="skuiRowIcon skuiRole-share"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Backup.Automation export') }}</span>
            <span class="skuiEntrySummary">{{ $t('SKUI.Backup.Automation export description') }}</span>
          </span>
          <input
            class="skuiEntrySwitch"
            type="checkbox"
            :checked="automationEnabled"
            @change="updateAutomationEnabled($event.target.checked)"
          >
        </label>
        <label class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'lock']"
            class="skuiRowIcon skuiRole-view"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Backup.Require token') }}</span>
            <span class="skuiEntrySummary">{{ $t('SKUI.Backup.Require token description') }}</span>
          </span>
          <input
            class="skuiEntrySwitch"
            type="checkbox"
            :checked="automationRequiresToken"
            @change="updateAutomationRequiresToken($event.target.checked)"
          >
        </label>
        <div
          v-if="automationRequiresToken"
          class="skuiEntryRow skuiIndent1"
        >
          <FontAwesomeIcon
            :icon="['fas', 'key']"
            class="skuiRowIcon skuiRole-share"
          />
          <button
            class="skuiEntryText"
            type="button"
            @click="copyAutomationToken"
          >
            <span class="skuiEntryTitle">{{ $t('SKUI.Backup.Automation token') }}</span>
            <span class="skuiEntrySummary">{{ abbreviatedToken }}</span>
          </button>
          <button
            class="skuiEntryAction"
            type="button"
            @click="regenerateAutomationToken"
          >
            {{ $t('SKUI.Backup.Regenerate') }}
          </button>
        </div>
      </SkuiFoldSection>

      <!--
        Device sync. Each device publishes ONE file describing its own state and reads
        the other's; the desktop app carries both over ssh. The rows split by platform
        because the phone's part is deliberately tiny — it has a directory and nothing
        else, since it never reaches across and so can never hold the radio awake.
      -->
      <SkuiFoldSection
        section-key="sync"
        :title="$t('SKUI.Sync.Section')"
      >
        <p class="skuiEntrySummary skuiIndent1">
          {{ $t('SKUI.Sync.Description') }}
        </p>

        <label class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'exchange-alt']"
            class="skuiRowIcon skuiRole-connect"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Sync.Enable') }}</span>
            <span class="skuiEntrySummary">{{ $t('SKUI.Sync.Enable description') }}</span>
          </span>
          <input
            class="skuiEntrySwitch"
            type="checkbox"
            :checked="syncEnabled"
            @change="updateSyncEnabled($event.target.checked)"
          >
        </label>

        <div class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'sync']"
            class="skuiRowIcon skuiRole-connect"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Sync.Status') }}</span>
            <span
              class="skuiEntrySummary"
              :class="{ skuiWarn: syncStatusIsProblem }"
            >
              {{ syncStatusText }}
            </span>
          </span>
          <button
            class="skuiEntryAction"
            type="button"
            :disabled="syncBusy"
            @click="syncNow"
          >
            {{ syncBusy ? $t('SKUI.Sync.Syncing') : $t('SKUI.Sync.Sync now') }}
          </button>
        </div>

        <!-- the phone: a real path, and the grant that makes it reachable -->
        <template v-if="IS_ANDROID">
          <div
            v-if="!syncStorageGranted"
            class="skuiEntryRow skuiIndent1"
          >
            <FontAwesomeIcon
              :icon="['fas', 'unlock']"
              class="skuiRowIcon skuiRole-view"
            />
            <span class="skuiEntryText">
              <span class="skuiEntrySummary skuiWarn">{{ $t('SKUI.Sync.No storage access') }}</span>
            </span>
            <button
              class="skuiEntryAction"
              type="button"
              @click="grantSyncStorage"
            >
              {{ $t('SKUI.Sync.Grant access') }}
            </button>
          </div>

          <div class="skuiEntryRow skuiIndent1">
            <FontAwesomeIcon
              :icon="['fas', 'hard-drive']"
              class="skuiRowIcon skuiRole-view"
            />
            <span class="skuiEntryText">
              <span class="skuiEntryTitle">{{ $t('SKUI.Sync.Sync directory') }}</span>
              <span class="skuiEntrySummary">{{ $t('SKUI.Sync.Sync directory description') }}</span>
            </span>
          </div>
          <input
            class="skuiEntryInput skuiIndent2"
            type="text"
            spellcheck="false"
            :value="syncAndroidDir"
            :aria-label="$t('SKUI.Sync.Sync directory')"
            @change="updateSyncPath('updateSkuiSyncAndroidDir', $event.target.value, '/sdcard/jiyudoga-sync')"
          >
        </template>

        <!-- the PC: it is the courier, so the ssh details live only here -->
        <template v-else>
          <div class="skuiEntryRow skuiIndent1">
            <FontAwesomeIcon
              :icon="['fas', 'mobile-screen']"
              class="skuiRowIcon skuiRole-connect"
            />
            <span class="skuiEntryText">
              <span class="skuiEntryTitle">{{ $t('SKUI.Sync.Phone host') }}</span>
              <span class="skuiEntrySummary">{{ $t('SKUI.Sync.Phone host description') }}</span>
            </span>
          </div>
          <input
            class="skuiEntryInput skuiIndent2"
            type="text"
            spellcheck="false"
            :value="syncHost"
            :aria-label="$t('SKUI.Sync.Phone host')"
            @change="updateSyncText('updateSkuiSyncHost', $event.target.value)"
          >

          <div class="skuiEntryRow skuiIndent1">
            <FontAwesomeIcon
              :icon="['fas', 'plug']"
              class="skuiRowIcon skuiRole-connect"
            />
            <span class="skuiEntryText">
              <span class="skuiEntryTitle">{{ $t('SKUI.Sync.Phone port') }}</span>
              <span class="skuiEntrySummary">{{ $t('SKUI.Sync.Phone port description') }}</span>
            </span>
            <input
              class="skuiEntryNumber"
              type="number"
              min="0"
              max="65535"
              :value="syncPort"
              :aria-label="$t('SKUI.Sync.Phone port')"
              @change="updateSyncPort($event.target.value)"
            >
          </div>

          <div class="skuiEntryRow skuiIndent1">
            <FontAwesomeIcon
              :icon="['fas', 'terminal']"
              class="skuiRowIcon skuiRole-view"
            />
            <span class="skuiEntryText">
              <span class="skuiEntryTitle">{{ $t('SKUI.Sync.Ssh arguments') }}</span>
              <span class="skuiEntrySummary">{{ $t('SKUI.Sync.Ssh arguments description') }}</span>
            </span>
          </div>
          <input
            class="skuiEntryInput skuiIndent2"
            type="text"
            spellcheck="false"
            :value="syncSshArgs"
            :aria-label="$t('SKUI.Sync.Ssh arguments')"
            @change="updateSyncText('updateSkuiSyncSshArgs', $event.target.value)"
          >

          <div class="skuiEntryRow skuiIndent1">
            <FontAwesomeIcon
              :icon="['fas', 'hard-drive']"
              class="skuiRowIcon skuiRole-view"
            />
            <span class="skuiEntryText">
              <span class="skuiEntryTitle">{{ $t('SKUI.Sync.Phone directory') }}</span>
            </span>
          </div>
          <input
            class="skuiEntryInput skuiIndent2"
            type="text"
            spellcheck="false"
            :value="syncRemoteDir"
            :aria-label="$t('SKUI.Sync.Phone directory')"
            @change="updateSyncPath('updateSkuiSyncRemoteDir', $event.target.value, '/sdcard/jiyudoga-sync')"
          >

          <div class="skuiEntryRow skuiIndent1">
            <FontAwesomeIcon
              :icon="['fas', 'hard-drive']"
              class="skuiRowIcon skuiRole-view"
            />
            <span class="skuiEntryText">
              <span class="skuiEntryTitle">{{ $t('SKUI.Sync.Local directory') }}</span>
              <span class="skuiEntrySummary">{{ $t('SKUI.Sync.Local directory default') }}</span>
            </span>
          </div>
          <input
            class="skuiEntryInput skuiIndent2"
            type="text"
            spellcheck="false"
            :value="syncLocalDir"
            :aria-label="$t('SKUI.Sync.Local directory')"
            @change="updateSyncText('updateSkuiSyncLocalDir', $event.target.value)"
          >
        </template>

        <label class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'power-off']"
            class="skuiRowIcon skuiRole-connect"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Sync.On start') }}</span>
            <span class="skuiEntrySummary">{{ $t('SKUI.Sync.On start description') }}</span>
          </span>
          <input
            class="skuiEntrySwitch"
            type="checkbox"
            :checked="syncOnStart"
            @change="updateSyncFlag('updateSkuiSyncOnStart', $event.target.checked)"
          >
        </label>

        <label class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'eye']"
            class="skuiRowIcon skuiRole-connect"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Sync.After watch') }}</span>
            <span class="skuiEntrySummary">{{ $t('SKUI.Sync.After watch description') }}</span>
          </span>
          <input
            class="skuiEntrySwitch"
            type="checkbox"
            :checked="syncAfterWatch"
            @change="updateSyncFlag('updateSkuiSyncAfterWatch', $event.target.checked)"
          >
        </label>
      </SkuiFoldSection>

      <!--
        Video download: where the watch page's download button puts files and what
        it calls them. The directory is asked for on the first download either way —
        on Android with the SAF picker, on desktop from the main process — so this
        section is where it gets reviewed and changed afterwards.
      -->
      <SkuiFoldSection
        section-key="download"
        :title="$t('SKUI.Download.Section')"
      >
        <p class="skuiEntrySummary skuiIndent1">
          {{ $t('SKUI.Download.Description') }}
        </p>

        <div
          v-if="IS_ANDROID"
          class="skuiPillRow skuiIndent1"
        >
          <button
            class="skuiPill skuiPillMain skuiPillOpens"
            type="button"
            @click="chooseDownloadDirectory"
          >
            <FontAwesomeIcon
              :icon="['fas', 'download']"
              class="skuiRowIcon skuiRole-share"
            />
            <span class="skuiPillLabel">{{ $t('SKUI.Download.Download directory') }}</span>
          </button>
          <span
            class="skuiEntrySummary skuiPillSummary"
            :class="{ skuiWarn: downloadDirectoryLabel === null }"
          >
            {{ downloadDirectoryLabel ?? $t('SKUI.Download.No download directory set') }}
          </span>
        </div>
        <div
          v-else
          class="skuiEntryRow skuiIndent1"
        >
          <FontAwesomeIcon
            :icon="['fas', 'download']"
            class="skuiRowIcon skuiRole-share"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Download.Download directory') }}</span>
            <span
              class="skuiEntrySummary"
              :class="{ skuiWarn: downloadDirectoryLabel === null }"
            >
              {{ downloadDirectoryLabel ?? $t('SKUI.Download.No download directory set') }}
            </span>
          </span>
        </div>

        <div class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'file-lines']"
            class="skuiRowIcon skuiRole-view"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Download.Filename template') }}</span>
            <span class="skuiEntrySummary">{{ $t('SKUI.Download.Tokens') }}</span>
            <span class="skuiEntrySummary">{{ $t('SKUI.Download.Date format hint') }}</span>
          </span>
        </div>
        <input
          class="skuiEntryInput skuiIndent2"
          type="text"
          spellcheck="false"
          :value="filenameTemplate"
          :aria-label="$t('SKUI.Download.Filename template')"
          @change="updateFilenameTemplate($event.target.value)"
        >
        <p class="skuiEntrySummary skuiIndent2">
          {{ $t('SKUI.Download.Preview', { name: filenamePreview }) }}
        </p>

        <div class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'ruler-horizontal']"
            class="skuiRowIcon skuiRole-view"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Download.Max filename length') }}</span>
            <span class="skuiEntrySummary">{{ $t('SKUI.Download.Bytes', { count: maxFilenameBytes }) }}</span>
          </span>
          <input
            class="skuiEntryNumber"
            type="number"
            min="40"
            max="255"
            step="1"
            :value="maxFilenameBytes"
            :aria-label="$t('SKUI.Download.Max filename length')"
            @change="updateMaxFilenameBytes($event.target.value)"
          >
        </div>
      </SkuiFoldSection>

      <!--
        Transcripts (白い熊, 2026-12-27): the Anthropic API key and the model that turn a
        video's captions into an article with a summary. The key travels in the backup
        (白い熊's choice) and never in device sync.
      -->
      <SkuiFoldSection
        section-key="transcript"
        :title="$t('SKUI.Transcript.Settings Section')"
      >
        <p class="skuiEntrySummary skuiIndent1">
          {{ $t('SKUI.Transcript.Settings Description') }}
        </p>

        <div class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'key']"
            class="skuiRowIcon skuiRole-connect"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Transcript.API key') }}</span>
            <span
              class="skuiEntrySummary"
              :class="{ skuiWarn: transcriptApiKey === '' }"
            >{{ transcriptApiKey === '' ? $t('SKUI.Transcript.API key missing') : $t('SKUI.Transcript.API key description') }}</span>
          </span>
        </div>
        <input
          class="skuiEntryInput skuiIndent2"
          type="password"
          autocomplete="off"
          spellcheck="false"
          :value="transcriptApiKey"
          :placeholder="'sk-ant-…'"
          :aria-label="$t('SKUI.Transcript.API key')"
          @change="updateTranscriptApiKey($event.target.value)"
        >

        <label class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'robot']"
            class="skuiRowIcon skuiRole-view"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Transcript.Model') }}</span>
            <span class="skuiEntrySummary">{{ $t('SKUI.Transcript.Model description') }}</span>
          </span>
          <select
            class="skuiEntrySelect"
            :value="transcriptModel"
            @change="updateTranscriptModel($event.target.value)"
          >
            <option
              v-for="model in TRANSCRIPT_MODELS"
              :key="model"
              :value="model"
            >{{ $t(`SKUI.Transcript.Models.${model}`) }}</option>
          </select>
        </label>

        <SkuiSliderRow
          class="skuiIndent1"
          icon="font"
          :label="$t('SKUI.Transcript.Text size')"
          :model-value="transcriptFontSize"
          :min="12"
          :max="40"
          :step="1"
          unit="px"
          @preview="value => (transcriptFontSizePreview = value)"
          @commit="updateTranscriptFontSize"
        />

        <SkuiSliderRow
          class="skuiIndent1"
          icon="bars"
          :label="$t('SKUI.Transcript.Line spacing')"
          :model-value="transcriptLineSpacing"
          :min="60"
          :max="180"
          :step="5"
          unit="%"
          @preview="value => (transcriptLineSpacingPreview = value)"
          @commit="updateTranscriptLineSpacing"
        />

        <!-- both sliders shown at work on two paragraphs, set as the transcript sets them -->
        <div
          class="skuiTranscriptSample skuiIndent1"
          :style="{ fontSize: `${transcriptFontSize}px`, lineHeight: transcriptLineSpacing / 100 }"
        >
          <p>{{ $t('SKUI.Transcript.Sample 1') }}</p>
          <p>{{ $t('SKUI.Transcript.Sample 2') }}</p>
        </div>

        <label class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'clock']"
            class="skuiRowIcon skuiRole-view"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Transcript.Show times') }}</span>
            <span class="skuiEntrySummary">{{ $t('SKUI.Transcript.Show times description') }}</span>
          </span>
          <input
            class="skuiEntrySwitch"
            type="checkbox"
            :checked="transcriptShowTimes"
            @change="store.dispatch('updateTranscriptShowTimes', $event.target.checked)"
          >
        </label>
      </SkuiFoldSection>

      <!--
        YouTube account: a browser's exported cookies, used only to play age-restricted
        videos. The cookies themselves stay in the main process / Kotlin, so all this
        section can see is whether there are any and whether YouTube still honours them.
      -->
      <SkuiFoldSection
        section-key="account"
        :title="$t('SKUI.Account.Section')"
      >
        <p class="skuiEntrySummary skuiIndent1">
          {{ $t('SKUI.Account.Description') }}
        </p>

        <div class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'cookie-bite']"
            class="skuiRowIcon skuiRole-contact"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Account.Cookies') }}</span>
            <span
              class="skuiEntrySummary"
              :class="{ skuiWarn: accountStatusIsProblem }"
            >
              {{ accountStatusText }}
            </span>
          </span>
          <button
            class="skuiEntryAction"
            type="button"
            :disabled="accountBusy"
            @click="accountDialogOpen = true"
          >
            {{ $t('SKUI.Account.Import') }}
          </button>
        </div>

        <SkuiAccountCookies
          v-if="accountDialogOpen"
          :expired="accountStatus.present && accountStatus.signedOut"
          @imported="onAccountImported"
          @close="accountDialogOpen = false"
        />

        <div
          v-if="accountStatus.present"
          class="skuiEntryRow skuiIndent1"
        >
          <FontAwesomeIcon
            :icon="['fas', 'trash']"
            class="skuiRowIcon skuiRole-delete"
          />
          <span class="skuiEntryText">
            <span class="skuiEntrySummary">{{ $t('SKUI.Account.Forget description') }}</span>
          </span>
          <button
            class="skuiEntryAction skuiPillDanger"
            type="button"
            :disabled="accountBusy"
            @click="forgetAccountCookies"
          >
            {{ $t('SKUI.Account.Forget') }}
          </button>
        </div>
      </SkuiFoldSection>

      <!--
        Subscriptions: the filter itself lives in the top bar (the funnel next to the
        profile bubble), because it is a view you switch while browsing. What belongs
        here is the one profile name the app owns rather than the user.
      -->
      <SkuiFoldSection
        section-key="subscriptions"
        :title="$t('SKUI.Subscriptions.Section')"
      >
        <p class="skuiEntrySummary skuiIndent1">
          {{ $t('SKUI.Subscriptions.Description') }}
        </p>

        <div class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'users']"
            class="skuiRowIcon skuiRole-contact"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Subscriptions.All Channels label') }}</span>
            <span class="skuiEntrySummary">{{ $t('SKUI.Subscriptions.All Channels label description') }}</span>
          </span>
        </div>
        <input
          class="skuiEntryInput skuiIndent2"
          type="text"
          spellcheck="false"
          maxlength="24"
          :value="allChannelsLabel"
          :aria-label="$t('SKUI.Subscriptions.All Channels label')"
          @change="updateAllChannelsLabel($event.target.value)"
        >
      </SkuiFoldSection>

      <!--
        Tabs: where a new one lands, and whether the strip is pinned open -- it normally
        earns its row only once there is something to switch between.
      -->
      <SkuiFoldSection
        section-key="tabs"
        :title="$t('SKUI.Tabs.Section')"
      >
        <p class="skuiEntrySummary skuiIndent1">
          {{ $t('SKUI.Tabs.Description') }}
        </p>

        <label class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'table-columns']"
            class="skuiRowIcon skuiRole-view"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Tabs.New tab position') }}</span>
            <span class="skuiEntrySummary">{{ $t('SKUI.Tabs.New tab position description') }}</span>
          </span>
          <select
            class="skuiEntrySelect"
            :value="tabsNewTabPosition"
            @change="updateTabsNewTabPosition($event.target.value)"
          >
            <option value="end">{{ $t('SKUI.Tabs.At the far right') }}</option>
            <option value="next">{{ $t('SKUI.Tabs.Beside this one') }}</option>
          </select>
        </label>

        <label class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'window-maximize']"
            class="skuiRowIcon skuiRole-view"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Tabs.Always show') }}</span>
            <span class="skuiEntrySummary">{{ $t('SKUI.Tabs.Always show description') }}</span>
          </span>
          <input
            class="skuiEntrySwitch"
            type="checkbox"
            :checked="tabsAlwaysShow"
            @change="updateTabsAlwaysShow($event.target.checked)"
          >
        </label>
      </SkuiFoldSection>

      <!--
        Similar tab: what the discovery feed has been taught in the active profile.
        Everything here is stored on the profile itself, so it travels with profile
        export/import like the starred videos do.
      -->
      <SkuiFoldSection
        section-key="similar"
        :title="$t('SKUI.Similar.Section')"
      >
        <p class="skuiEntrySummary skuiIndent1">
          {{ $t('SKUI.Similar.Description') }}
        </p>

        <label class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'arrow-down-wide-short']"
            class="skuiRowIcon skuiRole-view"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Similar.Rank by agreement') }}</span>
            <span class="skuiEntrySummary">{{ $t('SKUI.Similar.Rank by agreement description') }}</span>
          </span>
          <input
            class="skuiEntrySwitch"
            type="checkbox"
            :checked="similarSortByAgreement"
            @change="updateSimilarSort($event.target.checked)"
          >
        </label>

        <div class="skuiEntryRow skuiIndent1">
          <FontAwesomeIcon
            :icon="['fas', 'filter']"
            class="skuiRowIcon skuiRole-view"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ $t('SKUI.Similar.Minimum agreement') }}</span>
            <span class="skuiEntrySummary">{{ $t('SKUI.Similar.Minimum agreement description') }}</span>
          </span>
          <input
            class="skuiEntryNumber"
            type="number"
            min="1"
            max="5"
            step="1"
            :value="similarMinAgreement"
            :aria-label="$t('SKUI.Similar.Minimum agreement')"
            @change="updateSimilarMinAgreement($event.target.value)"
          >
        </div>

        <h5 class="skuiGroupTitle skuiIndent1">
          {{ $t('SKUI.Similar.Blocked channels') }}
        </h5>
        <p
          v-if="similarBlockedChannels.length === 0"
          class="skuiEntrySummary skuiIndent2"
        >
          {{ $t('SKUI.Similar.Nothing yet') }}
        </p>
        <div
          v-for="channel in similarBlockedChannels"
          :key="channel.id"
          class="skuiEntryRow skuiIndent2"
        >
          <FontAwesomeIcon
            :icon="['fas', 'ban']"
            class="skuiRowIcon skuiRole-block"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ channel.name || channel.id }}</span>
          </span>
          <button
            class="skuiEntryAction"
            type="button"
            @click="unblockSimilarChannel(channel.id)"
          >
            {{ $t('SKUI.Similar.Remove') }}
          </button>
        </div>

        <h5 class="skuiGroupTitle skuiIndent1">
          {{ $t('SKUI.Similar.Rejected videos') }}
        </h5>
        <p
          v-if="similarBlockedVideos.length === 0"
          class="skuiEntrySummary skuiIndent2"
        >
          {{ $t('SKUI.Similar.Nothing yet') }}
        </p>
        <div
          v-for="video in similarBlockedVideos"
          :key="video.videoId"
          class="skuiEntryRow skuiIndent2"
        >
          <FontAwesomeIcon
            :icon="['fas', 'ban']"
            class="skuiRowIcon skuiRole-block"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ video.title || video.videoId }}</span>
            <span class="skuiEntrySummary">{{ video.author }}</span>
          </span>
          <button
            class="skuiEntryAction"
            type="button"
            @click="unrejectSimilarVideo(video.videoId)"
          >
            {{ $t('SKUI.Similar.Remove') }}
          </button>
        </div>
        <p
          v-if="similarBlockedVideosHidden > 0"
          class="skuiEntrySummary skuiIndent2"
        >
          {{ $t('SKUI.Similar.And more', { count: similarBlockedVideosHidden }) }}
        </p>

        <h5 class="skuiGroupTitle skuiIndent1">
          {{ $t('SKUI.Similar.Learned words') }}
        </h5>
        <p
          v-if="similarTerms.length === 0"
          class="skuiEntrySummary skuiIndent2"
        >
          {{ $t('SKUI.Similar.Nothing yet') }}
        </p>
        <div
          v-else
          class="skuiTermList skuiIndent2"
        >
          <button
            v-for="term in similarTerms"
            :key="term.term"
            class="skuiTermChip"
            type="button"
            :title="$t('SKUI.Similar.Remove')"
            @click="clearSimilarNegativeTerm(term.term)"
          >
            {{ term.term }}
            <span class="skuiTermWeight">{{ $t('SKUI.Similar.Term weight', { count: term.weight }) }}</span>
          </button>
        </div>
        <p
          v-if="similarTermsHidden > 0"
          class="skuiEntrySummary skuiIndent2"
        >
          {{ $t('SKUI.Similar.And more', { count: similarTermsHidden }) }}
        </p>

        <h5 class="skuiGroupTitle skuiIndent1">
          {{ $t('SKUI.Similar.Suggestion sources') }}
        </h5>
        <p
          v-if="similarSeedChannels.length === 0"
          class="skuiEntrySummary skuiIndent2"
        >
          {{ $t('SKUI.Similar.Nothing yet') }}
        </p>
        <div
          v-for="seed in similarSeedChannels"
          :key="seed.id"
          class="skuiEntryRow skuiIndent2"
        >
          <FontAwesomeIcon
            :icon="['fas', 'seedling']"
            class="skuiRowIcon skuiRole-contact"
          />
          <span class="skuiEntryText">
            <span class="skuiEntryTitle">{{ seed.name || seed.id }}</span>
            <span class="skuiEntrySummary">
              {{ similarBlockedSeedChannelIds.has(seed.id)
                ? $t('SKUI.Similar.Seed blocked')
                : $t('SKUI.Similar.Seed demerits', { count: seed.demerits ?? 0 }) }}
            </span>
          </span>
          <button
            class="skuiEntryAction"
            type="button"
            @click="clearSimilarSeedChannel(seed.id)"
          >
            {{ $t('SKUI.Similar.Remove') }}
          </button>
        </div>

        <div class="skuiPillRow skuiIndent1">
          <button
            class="skuiPill skuiPillDanger"
            type="button"
            @click="showResetSimilarPrompt = true"
          >
            <FontAwesomeIcon
              :icon="['fas', 'rotate-left']"
              class="skuiRowIcon skuiRole-delete"
            />
            <span class="skuiPillLabel">{{ $t('SKUI.Similar.Reset') }}</span>
          </button>
        </div>
        <FtPrompt
          v-if="showResetSimilarPrompt"
          :label="$t('SKUI.Similar.Reset confirm')"
          :option-names="resetSimilarPromptNames"
          :option-values="RESET_SIMILAR_PROMPT_VALUES"
          is-first-option-destructive
          @click="handleResetSimilarPrompt"
        />
      </SkuiFoldSection>

      <SkuiFoldSection
        v-for="section in THEME_SECTIONS"
        :key="section.key"
        :section-key="`theme-${section.key}`"
        :title="$t(`SKUI.Sections.${section.key}`)"
      >
        <template v-if="section.key === 'File dialog'">
          <div class="skuiPillRow skuiIndent1">
            <button
              class="skuiPill skuiPillMain skuiPillOpens"
              type="button"
              @click="openFilesAccess"
            >
              <FontAwesomeIcon
                :icon="['fas', 'folder-open']"
                class="skuiRowIcon skuiRole-connect"
              />
              <span class="skuiPillLabel">{{ $t('SKUI.Files.Access.Title') }}</span>
            </button>
            <span
              class="skuiEntrySummary skuiPillSummary"
              :class="{ skuiWarn: filesAccessMissing }"
            >{{ filesAccessMissing ? $t('SKUI.Files.Access.Not granted') : $t('SKUI.Files.Access.Granted') }}</span>
          </div>
          <div class="skuiPillRow skuiIndent1">
            <button
              class="skuiPill skuiPillMain skuiPillOpens"
              type="button"
              @click="chooseTagList"
            >
              <FontAwesomeIcon
                :icon="['fas', 'tag']"
                class="skuiRowIcon skuiRole-contact"
              />
              <span class="skuiPillLabel">{{ $t('SKUI.Files.Tag list') }}</span>
            </button>
            <span class="skuiEntrySummary skuiPillSummary">{{ tagListPath || $t('SKUI.Files.No tag list') }}</span>
          </div>
          <div
            v-if="tagListPath"
            class="skuiPillRow skuiIndent1"
          >
            <button
              class="skuiPill"
              type="button"
              @click="setTagList('')"
            >
              <FontAwesomeIcon
                :icon="['fas', 'xmark']"
                class="skuiRowIcon skuiRole-delete"
              />
              <span class="skuiPillLabel">{{ $t('SKUI.Files.Use no tag list') }}</span>
            </button>
          </div>
          <p class="skuiEntrySummary skuiIndent1">
            {{ $t('SKUI.Files.Tag list description') }}
          </p>
        </template>
        <template
          v-for="group in section.groups"
          :key="group.key ?? 'main'"
        >
          <h5
            v-if="group.key !== null"
            class="skuiGroupTitle skuiIndent1"
          >
            {{ $t(`SKUI.Groups.${group.key}`) }}
          </h5>
          <template
            v-for="slot in group.slots"
            :key="slot.key"
          >
            <SkuiColorRow
              v-if="slot.kind === 'color'"
              :class="group.key === null ? 'skuiIndent1' : 'skuiIndent2'"
              :label="$t(`SKUI.Slots.${slot.key}`)"
              :icon="slot.icon"
              :tint="slot.tint"
              :model-color="resolvedColors[slot.key]"
              :is-overridden="slot.key in themeColors"
              :recent-colors="recentColors"
              @preview="color => previewColor(slot.key, color)"
              @commit="color => commitColor(slot.key, color)"
              @reset="resetColor(slot.key)"
            />
            <SkuiSliderRow
              v-else-if="slot.kind === 'dimen'"
              :class="group.key === null ? 'skuiIndent1' : 'skuiIndent2'"
              :label="$t(`SKUI.Slots.${slot.key}`)"
              :model-value="resolvedDims[slot.key]"
              :min="slot.min"
              :max="slot.max"
              :step="slot.step"
              :unit="slot.unit"
              @preview="value => previewDim(slot.key, value)"
              @commit="value => commitDim(slot.key, value)"
            />
            <SkuiFontRow
              v-else-if="slot.kind === 'font'"
              :class="group.key === null ? 'skuiIndent1' : 'skuiIndent2'"
              :font="resolvedFont"
              :custom-fonts="customFonts"
              :sample-color="sampleColor"
              @update-font="updateFont"
              @add-font="addFont"
            />
          </template>
        </template>
      </SkuiFoldSection>

      <!-- last, as in every sister app: what the app records about itself, all off by default -->
      <SkuiDiagnostics />

      <!-- the page's own housekeeping -->
      <SkuiFoldSection
        section-key="maintenance"
        :title="$t('SKUI.Maintenance.Section')"
      >
        <div class="skuiPillRow skuiIndent1">
          <button
            class="skuiPill"
            type="button"
            @click="showResetOrderPrompt = true"
          >
            <FontAwesomeIcon
              :icon="['fas', 'rotate-left']"
              class="skuiRowIcon skuiRole-view"
            />
            <span class="skuiPillLabel">{{ $t('SKUI.Maintenance.Reset section order') }}</span>
          </button>
          <span class="skuiEntrySummary skuiPillSummary">{{ $t('SKUI.Maintenance.Reset section order description') }}</span>
        </div>
        <div class="skuiPillRow skuiIndent1">
          <button
            class="skuiPill"
            type="button"
            @click="showResetFilterOrderPrompt = true"
          >
            <FontAwesomeIcon
              :icon="['fas', 'filter']"
              class="skuiRowIcon skuiRole-view"
            />
            <span class="skuiPillLabel">{{ $t('SKUI.Maintenance.Reset filter order') }}</span>
          </button>
          <span class="skuiEntrySummary skuiPillSummary">{{ $t('SKUI.Maintenance.Reset filter order description') }}</span>
        </div>
        <div class="skuiPillRow skuiIndent1">
          <button
            class="skuiPill skuiPillDanger"
            type="button"
            @click="showResetColorsPrompt = true"
          >
            <FontAwesomeIcon
              :icon="['fas', 'palette']"
              class="skuiRowIcon skuiRole-delete"
            />
            <span class="skuiPillLabel">{{ $t('SKUI.Maintenance.Reset all colours') }}</span>
          </button>
          <span class="skuiEntrySummary skuiPillSummary">{{ $t('SKUI.Maintenance.Reset all colours description') }}</span>
        </div>
        <FtPrompt
          v-if="showResetColorsPrompt"
          :label="$t('SKUI.Maintenance.Reset all colours confirm')"
          :option-names="resetColorsPromptNames"
          :option-values="RESET_ORDER_PROMPT_VALUES"
          is-first-option-destructive
          @click="handleResetColorsPrompt"
        />
        <FtPrompt
          v-if="showResetOrderPrompt"
          :label="$t('SKUI.Maintenance.Reset section order confirm')"
          :option-names="resetOrderPromptNames"
          :option-values="RESET_ORDER_PROMPT_VALUES"
          @click="handleResetOrderPrompt"
        />
        <FtPrompt
          v-if="showResetFilterOrderPrompt"
          :label="$t('SKUI.Maintenance.Reset filter order confirm')"
          :option-names="resetFilterOrderPromptNames"
          :option-values="RESET_ORDER_PROMPT_VALUES"
          @click="handleResetFilterOrderPrompt"
        />
      </SkuiFoldSection>
    </div>

    <SkuiExportImport
      v-if="panelOpen"
      @close="closePanel"
      @close-chain="closeChain"
    />
  </FtSettingsSection>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import android from 'android'
import { hasStorageAccess, requestStorageAccess } from '../../helpers/android/sync'
import { runSync } from '../../helpers/sync/index'
import { forgetYoutubeCookies, getYoutubeAccountStatus } from '../../helpers/youtube-account'

import FtPrompt from '../FtPrompt/FtPrompt.vue'
import FtSettingsSection from '../FtSettingsSection/FtSettingsSection.vue'
import SkuiAccountCookies from '../SkuiAccountCookies.vue'
import SkuiColorRow from './SkuiColorRow.vue'
import SkuiDiagnostics from './SkuiDiagnostics.vue'
import SkuiFoldSection from './SkuiFoldSection.vue'
import SkuiLanguageDialog from './SkuiLanguageDialog.vue'
import SkuiSectionIndex from './SkuiSectionIndex.vue'
import { provideSkuiPageLayout } from '../../helpers/skuiPageLayout'
import { resetFilterLayouts } from '../../helpers/skuiFilters'
import { skuiLanguageLabel } from '../../helpers/skuiLanguage'
import allLocales from '../../../../static/locales/activeLocales.json'
import SkuiExportImport from './SkuiExportImport.vue'
import SkuiFontRow from './SkuiFontRow.vue'
import SkuiSliderRow from './SkuiSliderRow.vue'

import { showToast } from '../../helpers/utils'
import { DEFAULT_TRANSCRIPT_MODEL, TRANSCRIPT_MODELS } from '../../helpers/transcript'
import {
  DEFAULT_FILENAME_TEMPLATE,
  DEFAULT_MAX_FILENAME_BYTES,
  buildDownloadFilename
} from '../../helpers/download-filename'
import store from '../../store/index'
import {
  SKUI_RECENT_COLORS_MAX,
  SKUI_SECTIONS,
  applySkuiTheme,
  colorToString,
  cssRgba,
  parseColor,
  parseTheme,
  resolveColors,
  resolveDims,
  resolveFont,
} from '../../helpers/skui'

const IS_ANDROID = !!process.env.IS_ANDROID

const { t } = useI18n()
const router = useRouter()

// ---- the folding page: its sections in their default order, for the index and the fold state ----

/**
 * The page's section registry: every top-level section with its title, its icon and which of
 * the seven section colours the icon is drawn in — by what KIND of thing the section is
 * (black-yellow-theme, "Section icons"): base = what the app is and its settings, controls =
 * what you operate, words = written and read, frame = the frame and its boxes, reach = the app
 * asks, offers or hands over, warning = resets, wipes and diagnostics, flash = a brief notice
 * (one section at most). The heading and the chip of a section both read this entry.
 *
 * The ORDER below is the default one, arranged so that no two neighbouring sections share a
 * colour. An order 白い熊 has dragged is stored and is never touched by a change here.
 */
const OWN_SECTIONS = {
  language: { titleKey: 'SKUI.Language.Section', icon: 'globe', color: 'words' },
  backup: { titleKey: 'SKUI.Backup.Export / Import', icon: 'file-export', color: 'reach' },
  sync: { titleKey: 'SKUI.Sync.Section', icon: 'exchange-alt', color: 'reach' },
  download: { titleKey: 'SKUI.Download.Section', icon: 'download', color: 'base' },
  transcript: { titleKey: 'SKUI.Transcript.Settings Section', icon: 'file-lines', color: 'words' },
  account: { titleKey: 'SKUI.Account.Section', icon: 'cookie-bite', color: 'base' },
  subscriptions: { titleKey: 'SKUI.Subscriptions.Section', icon: 'rss', color: 'base' },
  tabs: { titleKey: 'SKUI.Tabs.Section', icon: 'table-columns', color: 'frame' },
  similar: { titleKey: 'SKUI.Similar.Section', icon: 'seedling', color: 'base' },
  diagnostics: { titleKey: 'SKUI.Diag.Section', icon: 'gauge', color: 'warning' },
  maintenance: { titleKey: 'SKUI.Maintenance.Section', icon: 'rotate-left', color: 'warning' },
}

/** the file dialog is the phone's; the desktop has the system's */
const THEME_SECTIONS = SKUI_SECTIONS.filter(section => IS_ANDROID || !section.androidOnly)

const DEFAULT_SECTION_ORDER = [
  'language', // words — always first: its chip is the first chip
  'backup', // reach
  'account', // base
  'sync', // reach
  'download', // base
  'transcript', // words
  'tabs', // frame
  'subscriptions', // base
  'theme-Buttons', // controls
  'similar', // base
  'theme-Typography', // words
  'theme-Foundation', // base
  'theme-Text', // words
  'theme-Top bar', // frame
  'theme-Switches', // controls
  'theme-Side nav', // frame
  'theme-Fields', // words
  'theme-Dialogs', // reach
  'theme-Marks', // controls
  'theme-Menus', // reach
  'theme-Lists', // frame
  'theme-Filters', // controls
  'theme-Toasts', // flash
  'theme-File dialog', // reach
  'theme-Cards & links', // frame
  'theme-Share dialog', // reach
  'theme-Player', // base
  'theme-Shape & lines', // frame
  'diagnostics', // warning
  'theme-Roles', // base
  'maintenance', // warning
]

const pageSections = computed(() => {
  const registry = new Map()

  for (const [key, section] of Object.entries(OWN_SECTIONS)) {
    if (key === 'backup' && !IS_ANDROID) { continue }
    // eslint-disable-next-line @intlify/vue-i18n/no-dynamic-keys
    registry.set(key, { key, title: t(section.titleKey), icon: section.icon, color: section.color })
  }

  for (const section of THEME_SECTIONS) {
    registry.set(`theme-${section.key}`, {
      key: `theme-${section.key}`,
      // eslint-disable-next-line @intlify/vue-i18n/no-dynamic-keys
      title: t(`SKUI.Sections.${section.key}`),
      icon: section.icon,
      color: section.section
    })
  }

  const ordered = DEFAULT_SECTION_ORDER.filter(key => registry.has(key)).map(key => registry.get(key))
  // a section added to the table without a place in the order still shows, at the end
  const rest = [...registry.values()].filter(section => !DEFAULT_SECTION_ORDER.includes(section.key))

  return [...ordered, ...rest]
})

const pageLayout = provideSkuiPageLayout(pageSections)

const RESET_ORDER_PROMPT_VALUES = ['reset', 'cancel']
const resetOrderPromptNames = computed(() => [t('SKUI.Maintenance.Reset section order'), t('Cancel')])
const showResetOrderPrompt = ref(false)

/** @param {'reset' | 'cancel' | null} option */
function handleResetOrderPrompt(option) {
  showResetOrderPrompt.value = false

  if (option === 'reset') {
    pageLayout.resetOrder()
  }
}

// Maintenance › Reset filter order: every filter head's group order, chip order and pins
const resetFilterOrderPromptNames = computed(() => [t('SKUI.Maintenance.Reset filter order'), t('Cancel')])
const showResetFilterOrderPrompt = ref(false)

/** @param {'reset' | 'cancel' | null} option */
function handleResetFilterOrderPrompt(option) {
  showResetFilterOrderPrompt.value = false

  if (option === 'reset') {
    resetFilterLayouts()
  }
}

const languageDialogOpen = ref(false)
const languageLabel = computed(() => skuiLanguageLabel(
  store.getters.getCurrentLocale,
  allLocales,
  t('SKUI.Language.System default')
))

const panelOpen = ref(false)
const backupDirectoryName = ref(null)
const automationEnabled = ref(false)
const automationToken = ref('')
/**
 * Contract v2: off by default. The token row is hidden while this is off — a 48-character secret
 * sitting under a switch that ignores it invites 白い熊 to paste it somewhere it will do nothing.
 */
const automationRequiresToken = ref(false)

// Queried on opening the page, and again whenever the panel writes something, so the
// directory row and the panel's "last backup" line never show a stale answer.
function refreshBackupState() {
  if (!IS_ANDROID) { return }

  const directory = JSON.parse(android.getBackupDirectory())
  backupDirectoryName.value = directory.tree ? directory.name : null
  automationEnabled.value = android.isAutomationEnabled()
  automationToken.value = android.getAutomationToken()
  automationRequiresToken.value = android.automationRequiresToken()
}

onMounted(refreshBackupState)

// ---- Device sync ----

const syncEnabled = computed(() => store.getters.getSkuiSyncEnabled)
const syncOnStart = computed(() => store.getters.getSkuiSyncOnStart)
const syncAfterWatch = computed(() => store.getters.getSkuiSyncAfterWatch)
const syncAndroidDir = computed(() => store.getters.getSkuiSyncAndroidDir)
const syncHost = computed(() => store.getters.getSkuiSyncHost)
const syncPort = computed(() => store.getters.getSkuiSyncPort)
const syncSshArgs = computed(() => store.getters.getSkuiSyncSshArgs)
const syncRemoteDir = computed(() => store.getters.getSkuiSyncRemoteDir)
const syncLocalDir = computed(() => store.getters.getSkuiSyncLocalDir)

const accountStatus = ref({ present: false, importedAt: 0, signedOut: false })
const accountBusy = ref(false)
const accountDialogOpen = ref(false)

async function refreshAccountStatus() {
  try {
    accountStatus.value = await getYoutubeAccountStatus()
  } catch (error) {
    console.error('reading the YouTube account status failed', error)
  }
}

onMounted(refreshAccountStatus)

const accountStatusIsProblem = computed(() => accountStatus.value.present && accountStatus.value.signedOut)

const accountStatusText = computed(() => {
  const { present, importedAt, signedOut } = accountStatus.value

  if (!present) { return t('SKUI.Account.None') }

  const when = new Date(importedAt).toLocaleString()
  return signedOut ? t('SKUI.Account.Signed out status', { when }) : t('SKUI.Account.Imported', { when })
})

/**
 * @param {import('../../helpers/youtube-account').YoutubeAccountStatus} status
 */
function onAccountImported(status) {
  accountStatus.value = status
  accountDialogOpen.value = false
}

async function forgetAccountCookies() {
  accountBusy.value = true

  try {
    await forgetYoutubeCookies()
  } finally {
    accountBusy.value = false
    await refreshAccountStatus()
  }
}

const syncBusy = ref(false)
const syncStorageGranted = ref(true)

function refreshSyncStorageState() {
  if (!IS_ANDROID) { return }

  syncStorageGranted.value = hasStorageAccess()
}

onMounted(refreshSyncStorageState)

function grantSyncStorage() {
  requestStorageAccess()
}

const syncStatusIsProblem = computed(() => {
  const result = store.getters.getSkuiSyncLastResult

  return result.startsWith('error') || result === 'no-peer' ||
    result === 'no-storage-access' || result === 'no-directory'
})

const syncStatusText = computed(() => {
  const result = store.getters.getSkuiSyncLastResult
  const lastRun = store.getters.getSkuiSyncLastRun

  if (result === '' || lastRun === 0) { return t('SKUI.Sync.Never') }

  const when = new Date(lastRun).toLocaleString()

  if (result.startsWith('error')) {
    return t('SKUI.Sync.Failed', { message: result.replace(/^error:\s*/, '') })
  }

  if (result === 'no-peer') { return t('SKUI.Sync.No peer') }
  if (result === 'no-storage-access') { return t('SKUI.Sync.No storage access') }
  if (result === 'no-directory') { return t('SKUI.Sync.No directory') }

  if (result.startsWith('ok:')) {
    return t('SKUI.Sync.Merged', { count: result.slice(3), when })
  }

  return t('SKUI.Sync.Up to date', { when })
})

async function syncNow() {
  syncBusy.value = true

  try {
    await runSync('manual')
  } finally {
    syncBusy.value = false
    refreshSyncStorageState()
  }
}

/**
 * @param {boolean} value
 */
function updateSyncEnabled(value) {
  store.dispatch('updateSkuiSyncEnabled', value)

  if (value) {
    refreshSyncStorageState()
  }
}

/**
 * @param {string} action
 * @param {boolean} value
 */
function updateSyncFlag(action, value) {
  store.dispatch(action, value)
}

/**
 * @param {string} action
 * @param {string} value
 */
function updateSyncText(action, value) {
  store.dispatch(action, value.trim())
}

/**
 * A path that has been emptied falls back to the default rather than to nothing: an
 * empty sync directory would silently stop the sync with no visible cause.
 * @param {string} action
 * @param {string} value
 * @param {string} fallback
 */
function updateSyncPath(action, value, fallback) {
  store.dispatch(action, value.trim().replace(/\/+$/, '') || fallback)
}

/**
 * @param {string} value
 */
function updateSyncPort(value) {
  const parsed = Number.parseInt(value, 10)

  // 0 is the useful default, not a rejected value: it means "say nothing about the
  // port", which lets a Host block in ~/.ssh/config supply its own
  store.dispatch('updateSkuiSyncPort', Number.isFinite(parsed) && parsed > 0 && parsed < 65536 ? parsed : 0)
}

// ---- Similar tab ----

// Long lists are truncated: rejecting videos adds entries faster than anyone wants
// to scroll, and the point of the list is to spot and undo a mistaken tap
const SIMILAR_LIST_LIMIT = 40

const similarTuning = computed(() => store.getters.getActiveProfileSimilarTuning)

/** @type {import('vue').ComputedRef<Set<string>>} */
const similarBlockedSeedChannelIds = computed(() => store.getters.getSimilarBlockedSeedChannelIdSet)

const similarSortByAgreement = computed(() => store.getters.getSkuiSimilarSort === 'agreement')

const similarMinAgreement = computed(() => store.getters.getSkuiSimilarMinAgreement)

const similarBlockedChannels = computed(() => {
  return [...similarTuning.value.blockedChannels].sort((a, b) => (b.blockedAt ?? 0) - (a.blockedAt ?? 0))
})

const allSimilarBlockedVideos = computed(() => {
  return [...similarTuning.value.blockedVideos].sort((a, b) => (b.blockedAt ?? 0) - (a.blockedAt ?? 0))
})

const similarBlockedVideos = computed(() => allSimilarBlockedVideos.value.slice(0, SIMILAR_LIST_LIMIT))

const similarBlockedVideosHidden = computed(() => {
  return Math.max(0, allSimilarBlockedVideos.value.length - similarBlockedVideos.value.length)
})

const allSimilarTerms = computed(() => {
  return [...similarTuning.value.negativeTerms].sort((a, b) => b.weight - a.weight)
})

const similarTerms = computed(() => allSimilarTerms.value.slice(0, SIMILAR_LIST_LIMIT))

const similarTermsHidden = computed(() => {
  return Math.max(0, allSimilarTerms.value.length - similarTerms.value.length)
})

const similarSeedChannels = computed(() => {
  return [...similarTuning.value.seedChannels].sort((a, b) => (b.demerits ?? 0) - (a.demerits ?? 0))
})

/**
 * @param {boolean} byAgreement
 */
function updateSimilarSort(byAgreement) {
  store.dispatch('updateSkuiSimilarSort', byAgreement ? 'agreement' : 'newest')
}

/**
 * @param {string} value
 */
function updateSimilarMinAgreement(value) {
  const parsed = parseInt(value)

  store.dispatch('updateSkuiSimilarMinAgreement', isNaN(parsed) ? 1 : Math.min(5, Math.max(1, parsed)))
}

/**
 * @param {string} channelId
 */
function unblockSimilarChannel(channelId) {
  store.dispatch('unblockSimilarChannel', channelId)
}

/**
 * @param {string} videoId
 */
function unrejectSimilarVideo(videoId) {
  store.dispatch('unrejectSimilarVideo', videoId)
}

/**
 * @param {string} term
 */
function clearSimilarNegativeTerm(term) {
  store.dispatch('clearSimilarNegativeTerm', term)
}

/**
 * @param {string} channelId
 */
function clearSimilarSeedChannel(channelId) {
  store.dispatch('clearSimilarSeedChannel', channelId)
}

// Reset wipes a profile's whole Similar-tab training in one tap, so it asks first
const RESET_SIMILAR_PROMPT_VALUES = ['reset', 'cancel']
const resetSimilarPromptNames = computed(() => [
  t('SKUI.Similar.Reset action'),
  t('Cancel')
])
const showResetSimilarPrompt = ref(false)

/**
 * @param {'reset' | 'cancel' | null} option
 */
function handleResetSimilarPrompt(option) {
  showResetSimilarPrompt.value = false

  if (option === 'reset') {
    resetSimilarTuning()
  }
}

function resetSimilarTuning() {
  store.dispatch('resetSimilarTuning')

  showToast(t('SKUI.Similar.Reset done'))
}

// ---- subscriptions ----

const allChannelsLabel = computed(() => store.getters.getSkuiAllChannelsLabel)

/**
 * @param {string} value
 */
function updateAllChannelsLabel(value) {
  store.dispatch('updateSkuiAllChannelsLabel', value.trim())
}

// ---- tabs ----

const tabsAlwaysShow = computed(() => store.getters.getSkuiTabsAlwaysShow)
const tabsNewTabPosition = computed(() => store.getters.getSkuiTabsNewTabPosition)

const transcriptApiKey = computed(() => store.getters.getTranscriptApiKey ?? '')
const transcriptModel = computed(() => store.getters.getTranscriptModel || DEFAULT_TRANSCRIPT_MODEL)

/** @param {string} value */
function updateTranscriptApiKey(value) {
  store.dispatch('updateTranscriptApiKey', value.trim())
}

const transcriptFontSizePreview = ref(null)
const transcriptFontSize = computed(() => transcriptFontSizePreview.value ?? (store.getters.getTranscriptFontSize || 20))
const transcriptShowTimes = computed(() => store.getters.getTranscriptShowTimes === true)
const transcriptLineSpacingPreview = ref(null)
const transcriptLineSpacing = computed(() => transcriptLineSpacingPreview.value ?? (store.getters.getTranscriptLineSpacing || 90))

/** @param {number} value */
function updateTranscriptLineSpacing(value) {
  transcriptLineSpacingPreview.value = null
  store.dispatch('updateTranscriptLineSpacing', value)
}

/** @param {number} value */
function updateTranscriptFontSize(value) {
  transcriptFontSizePreview.value = null
  store.dispatch('updateTranscriptFontSize', value)
}

/** @param {string} value */
function updateTranscriptModel(value) {
  store.dispatch('updateTranscriptModel', value)
}

/**
 * @param {string} value 'end' at the far right of the strip, 'next' after the current tab
 */
function updateTabsNewTabPosition(value) {
  store.dispatch('updateSkuiTabsNewTabPosition', value)
}

/**
 * @param {boolean} value
 */
function updateTabsAlwaysShow(value) {
  store.dispatch('updateSkuiTabsAlwaysShow', value)
}

// ---- video download ----

const filenameTemplate = computed(() => store.getters.getDownloadFilenameTemplate)
const maxFilenameBytes = computed(() => store.getters.getDownloadMaxFilenameBytes)

const downloadDirectoryLabel = computed(() => {
  if (!IS_ANDROID) {
    // set by the main-process picker on the first download
    return store.getters.getDownloadDirectoryPath || null
  }

  const tree = store.getters.getDownloadDirectoryTree
  if (!tree) { return null }

  // a device directory resolves to a real path; anything else (cloud providers)
  // has only the tree uri to show
  return android.treeUriToPath(tree) || decodeURIComponent(tree)
})

// what the current template would produce, so the effect of an edit is visible
// without downloading anything
const filenamePreview = computed(() => buildDownloadFilename(
  filenameTemplate.value,
  {
    title: 'Some rather long video title that shows where the truncation falls',
    channel: 'Channel Name',
    published: Date.parse('2022-07-02T12:00:00'),
    videoId: 'c70sYunZ3jI',
    resolution: '1080p',
    ext: 'mkv'
  },
  maxFilenameBytes.value
))

// Android's page for the access to all files; its state is read again on the way back
const filesAccessMissing = ref(IS_ANDROID && android.needsAllFilesAccess())

function openFilesAccess() {
  android.requestAllFilesAccess()
}

function readFilesAccess() {
  filesAccessMissing.value = android.needsAllFilesAccess()
}

if (IS_ANDROID) {
  window.addEventListener('app-resume', readFilesAccess)
  onBeforeUnmount(() => window.removeEventListener('app-resume', readFilesAccess))
}

// the Org file with the tags the file dialog's search knows; one file for all apps
const tagListPath = ref(IS_ANDROID ? window.AndroidFiles.getTagListPath() : '')

/** @param {string} path */
function setTagList(path) {
  window.AndroidFiles.setTagListPath(path)
  tagListPath.value = path
}

async function chooseTagList() {
  const { askOpenFile } = await import('../../helpers/android/fileDialog')
  const chosen = await askOpenFile(t('SKUI.Files.Purposes.Tag list'), ['org'], ['*/*'])
  const path = chosen ? android.treeUriToPath(chosen.uri) : ''

  if (path !== '') setTagList(path)
}

async function chooseDownloadDirectory() {
  const { askDirectory, USER_CANCELED } = await import('../../helpers/android/fileDialog')
  const response = await askDirectory(t('SKUI.Files.Purposes.Downloads'), store.getters.getDownloadDirectoryTree)

  if (response === USER_CANCELED) { return }

  store.dispatch('updateDownloadDirectoryTree', response)
}

/**
 * @param {string} value
 */
function updateFilenameTemplate(value) {
  store.dispatch('updateDownloadFilenameTemplate', value.trim() || DEFAULT_FILENAME_TEMPLATE)
}

/**
 * @param {string} value
 */
function updateMaxFilenameBytes(value) {
  const parsed = Number.parseInt(value, 10)

  store.dispatch(
    'updateDownloadMaxFilenameBytes',
    Number.isFinite(parsed) ? Math.min(255, Math.max(40, parsed)) : DEFAULT_MAX_FILENAME_BYTES
  )
}

const abbreviatedToken = computed(() => {
  const token = automationToken.value
  if (token.length <= 20) { return token }
  return `${token.slice(0, 8)}…${token.slice(-8)}`
})

/**
 * @param {boolean} enabled
 */
function updateAutomationEnabled(enabled) {
  android.setAutomationEnabled(enabled)
  automationEnabled.value = enabled
}

/**
 * @param {boolean} required
 */
function updateAutomationRequiresToken(required) {
  android.setAutomationRequiresToken(required)
  automationRequiresToken.value = required
}

function copyAutomationToken() {
  android.copyToClipboard('automation token', automationToken.value)
  showToast(t('SKUI.Backup.Token copied'))
}

function regenerateAutomationToken() {
  automationToken.value = android.regenerateAutomationToken()
  showToast(t('SKUI.Backup.Token regenerated'))
}

function closePanel() {
  panelOpen.value = false
  refreshBackupState()
}

/**
 * A finished export or import closes the whole chain: the info dialog (already gone by
 * now), the Export/Import panel, and the UI settings page itself.
 */
function closeChain() {
  panelOpen.value = false
  router.back()
}

const theme = computed(() => parseTheme(store.getters.getSkuiTheme))
const themeColors = computed(() => theme.value.colors ?? {})
const resolvedColors = computed(() => resolveColors(theme.value))
const resolvedDims = computed(() => resolveDims(theme.value))
const resolvedFont = computed(() => resolveFont(theme.value))
const sampleColor = computed(() => cssRgba(resolvedColors.value.text))

const customFonts = computed(() => {
  try {
    const parsed = JSON.parse(store.getters.getSkuiCustomFonts)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
})

const recentColors = computed(() => {
  try {
    const parsed = JSON.parse(store.getters.getSkuiRecentColors)
    return (Array.isArray(parsed) ? parsed : []).map(value => parseColor(value)).filter(color => color !== null)
  } catch {
    return []
  }
})

/**
 * Live preview: commit the mutated theme to the store WITHOUT persisting
 * (mutation only) — the App-level watcher restyles the whole app instantly.
 * Persist (dispatch) happens on slider release / explicit actions.
 * @param {object} nextTheme
 * @param {boolean} persist
 */
function pushTheme(nextTheme, persist) {
  const json = JSON.stringify(nextTheme)
  if (persist) {
    store.dispatch('updateSkuiTheme', json)
  } else {
    store.commit('setSkuiTheme', json)
  }
}

function themeWithColor(slotKey, color) {
  const next = { ...theme.value, colors: { ...themeColors.value } }
  next.colors[slotKey] = colorToString(color)
  return next
}

function previewColor(slotKey, color) {
  pushTheme(themeWithColor(slotKey, color), false)
}

function commitColor(slotKey, color) {
  pushTheme(themeWithColor(slotKey, color), true)
  addRecentColor(color)
}

function resetColor(slotKey) {
  const next = { ...theme.value, colors: { ...themeColors.value } }
  delete next.colors[slotKey]
  pushTheme(next, true)
}

// Maintenance › Reset all colours: every role back to its default (fonts and shapes stay)
const showResetColorsPrompt = ref(false)
const resetColorsPromptNames = computed(() => [t('SKUI.Maintenance.Reset all colours'), t('Cancel')])

/** @param {'reset' | 'cancel' | null} option */
function handleResetColorsPrompt(option) {
  showResetColorsPrompt.value = false

  if (option === 'reset') {
    pushTheme({ ...theme.value, colors: {} }, true)
  }
}

function addRecentColor(color) {
  const value = colorToString(color)
  const next = [value]
  for (const existing of recentColors.value) {
    const existingValue = colorToString(existing)
    if (existingValue !== value && next.length < SKUI_RECENT_COLORS_MAX) {
      next.push(existingValue)
    }
  }
  store.dispatch('updateSkuiRecentColors', JSON.stringify(next))
}

function themeWithDim(slotKey, value) {
  const next = { ...theme.value, dims: { ...(theme.value.dims ?? {}) } }
  next.dims[slotKey] = value
  return next
}

function previewDim(slotKey, value) {
  pushTheme(themeWithDim(slotKey, value), false)
}

function commitDim(slotKey, value) {
  pushTheme(themeWithDim(slotKey, value), true)
}

function updateFont(partial, persist) {
  const next = { ...theme.value, font: { ...(theme.value.font ?? {}), ...partial } }
  pushTheme(next, persist)
}

function addFont(font) {
  const withoutDuplicate = customFonts.value.filter(existing => existing.name !== font.name)
  const nextFonts = [...withoutDuplicate, font]
  store.dispatch('updateSkuiCustomFonts', JSON.stringify(nextFonts))
  // register the @font-face immediately so the picker and sample render it
  applySkuiTheme(theme.value, nextFonts)
  updateFont({ family: font.name }, true)
}
</script>

<style scoped src="./SkuiSettings.css" />
