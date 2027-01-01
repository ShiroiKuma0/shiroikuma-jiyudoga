<template>
  <div
    ref="videoLayout"
    class="videoLayout"
    :class="{
      isLoading: isLoading && !isPlaylistDragging,
      useTheatreMode: useTheatreMode && (!isLoading || isPlaylistDragging),
      noSidebar: !theatrePossible,
      skuiSideSized: sideSized,
      skuiSideHidden: layout.sideHidden,
      skuiVideoSized: videoHeight > 0
    }"
    :style="layoutStyle"
  >
    <ft-loader
      v-if="isLoading && !isPlaylistDragging"
      :fullscreen="true"
    />
    <div
      v-if="(isFamilyFriendly || !showFamilyFriendlyOnly)"
      class="videoArea"
    >
      <div class="videoAreaMargin">
        <ft-loader
          v-if="isLoading && isPlaylistDragging"
          :fullscreen="true"
        />
        <ft-shaka-video-player
          v-if="!isLoading && (!isUpcoming || playabilityStatus === 'OK') && !errorMessage"
          ref="player"
          :manifest-src="manifestSrc"
          :manifest-mime-type="manifestMimeType"
          :sabr-data="sabrData"
          :legacy-formats="legacyFormats"
          :start-time="startTimeSeconds"
          :captions="captions"
          :hls-audio-metadata="hlsAudioMetadata"
          :storyboard-src="videoStoryboardSrc"
          :format="activeFormat"
          :thumbnail="thumbnail"
          :video-id="videoId"
          :channel-id="channelId"
          :chapters="videoChapters"
          :current-chapter-index="videoCurrentChapterIndex"
          :chapters-src="chaptersSrc"
          :title="videoTitle"
          :theatre-possible="theatrePossible"
          :use-theatre-mode="useTheatreMode"
          :autoplay-possible="autoplayPossible"
          :autoplay-enabled="autoplayEnabled"
          :watching-playlist="watchingPlaylist"
          :vr-projection="vrProjection"
          :start-in-fullscreen="startNextVideoInFullscreen"
          :start-in-fullwindow="startNextVideoInFullwindow"
          :start-in-pip="startNextVideoInPip"
          :current-playback-rate="currentPlaybackRate"
          :delay-load-until-unix="adEndTimeUnixMs"
          class="videoPlayer"
          @error="handlePlayerError"
          @loaded="handleVideoLoaded"
          @timeupdate="onPlayerTimeUpdate"
          @ended="handleVideoEnded"
          @toggle-theatre-mode="useTheatreMode = !useTheatreMode"
          @toggle-autoplay="toggleAutoplay"
          @playback-rate-updated="updatePlaybackRate"
          @skip-to-next="handleSkipToNext"
          @skip-to-prev="handleSkipToPrev"
          @player-reload-requested="onPlayerReloadRequested"
        />
        <div
          v-if="!isLoading && (isUpcoming || errorMessage)"
          class="videoPlayer"
        >
          <img
            v-if="!isUpcoming || playabilityStatus !== 'OK'"
            :src="thumbnail"
            class="videoThumbnail"
            :class="{ 'videoThumbnailBorder': thumbnailOnly }"
            alt=""
          >
          <div
            v-if="isUpcoming"
            class="premiereDate"
            :class="{trailer: isUpcoming && playabilityStatus === 'OK'}"
          >
            <font-awesome-icon
              :icon="['fas', 'satellite-dish']"
              class="premiereIcon"
            />
            <p
              v-if="upcomingTimestamp !== null"
              class="premiereText"
            >
              <span
                class="premiereTextTimeLeft"
              >
                {{ $t("Video.Premieres") }} {{ upcomingTimeLeft }}
              </span>
              <br>
              <span
                class="premiereTextTimestamp"
              >
                {{ upcomingTimestamp }}
              </span>
            </p>
            <p
              v-else
              class="premiereText"
            >
              {{ $t("Video.Starting soon, please refresh the page to check again") }}
            </p>
          </div>
          <div
            v-else-if="errorMessage"
            class="errorContainer"
          >
            <div
              class="errorWrapper"
            >
              <font-awesome-icon
                :icon="customErrorIcon || ['fas', 'exclamation-circle']"
                aria-hidden="true"
                class="errorIcon"
              />
              <p
                class="errorMessage"
              >
                {{ errorMessage }}
              </p>
            </div>
          </div>
        </div>
      </div>
      <!--
        白い熊 自由動画: the video stays where it is while the rest scrolls below it; this bar
        under it sets its size — drag up for a smaller video, double-click for the original
      -->
      <div
        v-if="!isLoading"
        class="skuiVideoSplitter"
        role="separator"
        aria-orientation="horizontal"
        :title="t('SKUI.Watch.Video handle')"
        @pointerdown="startVideoResize"
        @dblclick="resetVideoHeight"
      >
        <span class="skuiSplitterGrip" />
      </div>
    </div>
    <ft-age-restricted
      v-if="(!isLoading && !isFamilyFriendly && showFamilyFriendlyOnly)"
      class="ageRestricted"
    />
    <div
      v-if="!thumbnailOnly && (isFamilyFriendly || !showFamilyFriendlyOnly)"
      class="infoArea"
    >
      <watch-video-info
        v-if="!isLoading"
        :id="videoId"
        :title="videoTitle"
        :channel-id="channelId"
        :channel-name="channelName"
        :channel-thumbnail="channelThumbnail"
        :published="videoPublished"
        :premiere-date="premiereDate"
        :subscription-count-text="channelSubscriptionCountText"
        :like-count="videoLikeCount"
        :dislike-count="videoDislikeCount"
        :view-count="videoViewCount"
        :get-timestamp="getTimestamp"
        :is-live-content="isLiveContent"
        :is-live="isLive"
        :is-upcoming="isUpcoming"
        :playlist-id="playlistId"
        :get-playlist-state="getPlaylistState"
        :length-seconds="videoLengthSeconds"
        :video-thumbnail="thumbnail"
        :in-user-playlist="!!selectedUserPlaylist"
        :is-unlisted="isUnlisted"
        :content-disclosures="contentDisclosures"
        :can-save-watched-progress="canSaveWatchProgress"
        class="watchVideo"
        :class="{ theatreWatchVideo: useTheatreMode }"
        @change-format="handleFormatChange"
        @download-video="openVideoDownload"
        @pause-player="pausePlayer"
        @save-watched-progress="handleWatchProgressManualSave"
        @study-export="handleStudyExport"
        @reload-player="onManualReloadRequested"
      />
      <SkuiAccountCookies
        v-if="accountCookiesDialog !== null"
        :expired="accountCookiesDialog === 'expired'"
        :age-restricted="accountCookiesDialog === 'missing'"
        @imported="onAccountCookiesImported"
        @close="accountCookiesDialog = null"
      />
      <SkuiDownloadOptions
        v-if="downloadOptionsPicker"
        :tracks="captions"
        :sabr-formats="sabrFormats"
        :adaptive-formats="adaptiveFormats"
        :legacy-formats="legacyFormats"
        :audio-only="isMusicTrack"
        :spoken-language="captions.find((track) => track.id?.startsWith('a.'))?.language ?? ''"
        :transcript-state="downloadTranscriptState"
        @start="startVideoDownloadWithOptions"
        @cancel="downloadOptionsPicker = false"
      />
      <SkuiDownloadProgress
        v-if="downloadState !== null"
        :stage="downloadState.stage"
        :fraction="downloadState.fraction"
        :received="downloadState.received"
        :total="downloadState.total"
        :step="downloadState.step"
        :file-name="downloadState.fileName"
        :message="downloadState.message"
        :can-retry-through-invidious="downloadState.canRetryThroughInvidious === true"
        @retry-through-invidious="retryVideoDownloadThroughInvidious"
        @cancel="cancelVideoDownload"
        @close="downloadState = null"
      />
      <watch-video-chapters
        v-if="!hideChapters && !isLoading && videoChapters.length > 0"
        :chapters="videoChapters"
        :current-chapter-index="videoCurrentChapterIndex"
        :kind="videoChaptersKind"
        class="watchVideo"
        :class="{ theatreWatchVideo: useTheatreMode }"
        @timestamp-event="changeTimestamp"
      />
      <!-- 白い熊 自由動画: description and comments fold away, so the transcript can come up -->
      <SkuiWatchFold
        v-if="!isLoading"
        :title="t('SKUI.Watch.Description and comments')"
        icon="comment"
        :open="detailsOpen"
        class="watchVideo skuiDetailsFold"
        :class="{ theatreWatchVideo: useTheatreMode }"
        @toggle="changeLayout({ detailsOpen: !detailsOpen })"
      >
        <watch-video-description
          v-if="!isLoading && !hideVideoDescription"
          :description="videoDescription"
          :description-html="videoDescriptionHtml"
          :license="license"
          :content-disclosures="contentDisclosures"
          class="watchVideo"
          :class="{ theatreWatchVideo: useTheatreMode }"
          @timestamp-event="changeTimestamp"
        />
        <CommentSection
          v-if="!isLoading && !isLive && !hideComments"
          :id="videoId"
          class="watchVideo"
          :class="{ theatreWatchVideo: useTheatreMode }"
          :channel-thumbnail="channelThumbnail"
          :channel-name="channelName"
          :video-player-ready="videoPlayerLoaded"
          @timestamp-event="changeTimestamp"
        />
      </SkuiWatchFold>
    </div>
    <div
      v-if="(isFamilyFriendly || !showFamilyFriendlyOnly)"
      ref="sidebarArea"
      class="sidebarArea"
    >
      <!--
        白い熊 自由動画: drag to widen the side column (and narrow the video), or the other
        way; a double click goes back to upstream's third. It stays wherever it is
        let go. A click on the thicker middle hides the column entirely, and the button at the
        far right of the top bar brings it back. Only in the two-column layout
      -->
      <div
        v-if="!isLoading"
        class="skuiSideHandle"
        role="separator"
        aria-orientation="vertical"
        :title="t('SKUI.Transcript.Resize handle')"
        @pointerdown="startSideResize"
        @dblclick="resetSideWidth"
      >
        <span class="skuiSideGrip" />
      </div>
      <watch-video-live-chat
        v-if="!isLoading && !thumbnailOnly && !hideLiveChat && (isLive || isUpcoming)"
        :live-chat="liveChat"
        :video-id="videoId"
        :channel-id="channelId"
        class="watchVideoSideBar watchVideoPlaylist"
        :class="{ theatrePlaylist: useTheatreMode }"
      />
      <watch-video-playlist
        v-if="watchingPlaylist"
        v-show="!isLoading || isPlaylistDragging"
        ref="watchVideoPlaylist"
        :watch-view-loading="isLoading"
        :playlist-id="playlistId"
        :playlist-type="playlistType"
        :video-id="videoId"
        :playlist-item-id="playlistItemId"
        class="watchVideoSideBar watchVideoPlaylist"
        :class="{ theatrePlaylist: useTheatreMode }"
        @pause-player="pausePlayer"
        @dragging-change="isPlaylistDragging = $event"
      />
      <!--
        白い熊 自由動画: the readable transcript takes Up Next's place, open; Up Next folds below
        it (白い熊, 2026-12-27)
      -->
      <SkuiWatchFold
        v-if="!isLoading && !isLive && !isUpcoming"
        :title="t('SKUI.Transcript.Section')"
        icon="file-lines"
        :open="transcriptOpen"
        class="watchVideoSideBar skuiWatchSideFold skuiTranscriptSideFold"
        :class="{ theatreRecommendations: useTheatreMode }"
        @toggle="changeLayout({ transcriptOpen: !transcriptOpen })"
      >
        <SkuiTranscript
          :video-id="videoId"
          :title="videoTitle"
          :captions="captions"
          :chapters="videoChapters"
          :current-time="transcriptTime"
          @seek="playFromTranscript"
        />
      </SkuiWatchFold>
      <!--
        between the transcript and Up Next, where the two share the column: drag up to show
        more of Up Next, down to give the transcript the room
      -->
      <div
        v-if="!isLoading && !isLive && !isUpcoming && !thumbnailOnly && !hideRecommendedVideos"
        class="skuiUpNextSplitter"
        role="separator"
        aria-orientation="horizontal"
        :title="t('SKUI.Watch.Up Next handle')"
        @pointerdown="startUpNextResize"
      >
        <span class="skuiSplitterGrip" />
      </div>
      <SkuiWatchFold
        v-if="!isLoading && !thumbnailOnly && !hideRecommendedVideos"
        :title="t('Up Next')"
        icon="list"
        :open="upNextOpen || upNextHeightDrag !== null"
        class="watchVideoSideBar skuiWatchSideFold skuiUpNextFold"
        :class="{ theatreRecommendations: useTheatreMode }"
        @toggle="changeLayout({ upNextOpen: !upNextOpen })"
      >
        <watch-video-recommendations
          :data="recommendedVideos"
          class="watchVideoRecommendations"
          :class="{
            watchVideoRecommendationsLowerCard: watchingPlaylist || isLive,
            watchVideoRecommendationsNoCard: !watchingPlaylist || !isLive
          }"
          @pause-player="pausePlayer"
        />
      </SkuiWatchFold>
    </div>
  </div>
</template>

<script src="./Watch.js" />
<style scoped src="./Watch.scss" lang="scss" />
