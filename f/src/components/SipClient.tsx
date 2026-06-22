// src/components/SipClient.tsx
import React, { useEffect, useRef, useState } from "react";
import useSip from "../hooks/useSip";
import styles from "../styles/SipClient.module.css";
import {useLanguage} from "@/contexts/LanguageContext.tsx";

export default function SipClient() {
  const { t } = useLanguage();
  const {
    regStatus,
    callStatus,
    logs,
    formatPhone,
    sipCall,
    sipHangUp,
    sendDTMF,
    clearLogs,
    setAudioRefs,
  } = useSip();

  const ringtoneRef = useRef<HTMLAudioElement | null>(null);
  const ringbackRef = useRef<HTMLAudioElement | null>(null);
  const dtmfRef = useRef<HTMLAudioElement | null>(null);
  const audioRemoteRef = useRef<HTMLAudioElement | null>(null);

  const [num, setNum] = useState("");
  const [volume, setVolume] = useState(1);

  useEffect(() => {
    setAudioRefs({
      ringtone: ringtoneRef.current,
      ringback: ringbackRef.current,
      dtmf: dtmfRef.current,
      audioRemote: audioRemoteRef.current,
    });
  }, [setAudioRefs]);

  useEffect(() => {
    // set volumes on all audio tags
    const els = document.querySelectorAll("audio");
    els.forEach((a) => ((a as HTMLAudioElement).volume = volume));
  }, [volume]);

  function onDigit(d: string) {
    setNum((s) => s + d);
    sendDTMF(d);
  }

  function onCall() {
    if (!num) return;
    sipCall(num);
    setNum("");
  }

  function onDoubleClickLog(uri: string) {
    setNum(uri);
    sipCall(uri);
  }

  return (
    <div id="sipClient" className={styles.sipClient}>
      <div className="container-fluid">
        <div className="clearfix sipStatus">
          <div
            id="txtCallStatus"
            className="pull-right"
            dangerouslySetInnerHTML={{ __html: callStatus || "&nbsp;" }}
          />
          <div id="txtRegStatus">
            <i className="fa fa-signal" /> {regStatus}
          </div>
        </div>

        <div className="form-group" id="phoneUI">
          <div className="input-group">
            <div className="input-group-btn">
              <div className="dropdown">
                <button
                  className="btn btn-sm btn-primary dropdown-toggle"
                  data-toggle="dropdown"
                  title={t("button.show_keypad")}
                >
                  <i className="fa fa-th"></i>
                </button>
                <div
                  id="sip-dialpad"
                  className="dropdown-menu"
                  style={{ display: "block", position: "static" }}
                >
                  {[
                    "1",
                    "2",
                    "3",
                    "4",
                    "5",
                    "6",
                    "7",
                    "8",
                    "9",
                    "*",
                    "0",
                    "#",
                  ].map((d) => (
                    <button
                      key={d}
                      type="button"
                      className="btn btn-default digit"
                      data-digit={d}
                      onClick={() => onDigit(d)}
                      style={{ margin: "6px" }}
                    >
                      {d} <span />
                    </button>
                  ))}
                  <div style={{ clear: "both" }}>{t("label.andnbsp")}</div>
                  <button
                    className="btn btn-success btn-block btnCall"
                    onClick={onCall}
                  >
                    <i className="fa fa-play" /> {t("button.send")}
                  </button>
                </div>
              </div>
            </div>

            <input
              id="numDisplay"
              className="form-control text-center input-sm"
              placeholder={t("label.enter_number")}
              value={num}
              onChange={(e) => setNum(e.target.value)}
            />

            <div className="input-group-btn input-group-btn-sm">
              <div className="dropdown">
                <button
                  className="btn btn-sm btn-primary dropdown-toggle"
                  id="btnVol"
                  data-toggle="dropdown"
                  title={t("button.volume")}
                >
                  <i className="fa fa-fw fa-volume-up" />
                </button>
                <div
                  className="dropdown-menu dropdown-menu-right"
                  style={{ padding: "10px" }}
                >
                  <input
                    id="sldVolume"
                    type="range"
                    min={0}
                    max={100}
                    value={volume * 100}
                    onChange={(e) => setVolume(Number(e.target.value) / 100)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="well-sip">
          <div
            id="sip-splash"
            className="text-muted text-center panel panel-default"
            style={{ display: logs.length ? "none" : "block" }}
          >
            <div className="panel-body">
              <h3 className="page-header">
                <span className="fa-stack fa-2x">
                  <i className="fa fa-circle fa-stack-2x text-success"></i>
                  <i className="fa fa-phone fa-stack-1x fa-inverse"></i>
                </span>
                <br />
                {t("label.this_is_your_phone")}
              </h3>
              <p className="lead">
                {t("label.to_make_a_call_enter_a_number_or_sip_address_in_the_box_abov")}
              </p>
              <small>
                {t("label.closing_this_window_will_cause_calls_to_go_to_voicemail")}
              </small>
            </div>
          </div>

          <div
            id="sip-log"
            className="panel panel-default"
            style={{ display: logs.length ? "block" : "none" }}
          >
            <div className="panel-heading">
              <h4 className="text-muted panel-title">
                {t("label.recent_calls")}
                <span className="pull-right">
                  <i
                    className="fa fa-trash text-muted sipLogClear"
                    title={t("label.clear_log")}
                    onClick={clearLogs}
                  />
                </span>
              </h4>
            </div>
            <div
              id="sip-logitems"
              className="list-group"
              style={{ height: 332, overflow: "auto" }}
            >
              {logs.length === 0 ? (
                <p className="text-muted text-center">
                  {t("label.no_recent_calls_from_this_browser")}
                </p>
              ) : (
                logs.map((item: any) => {
                  const callActive =
                    item.status !== "ended" && item.status !== "missed";
                  const callLength =
                    item.status !== "ended" ? (
                      <span id={item.id} />
                    ) : (
                      moment.duration(item.stop - item.start).humanize()
                    );
                  const callClass = "";
                  return (
                    <div
                      key={item.id}
                      className={`list-group-item sip-logitem clearfix ${callClass}`}
                      data-uri={item.uri}
                      data-sessionid={item.id}
                      title={t("label.double_click_to_call")}
                      onDoubleClick={() => onDoubleClickLog(item.uri)}
                    >
                      <div className="clearfix">
                        <div className="pull-left">
                          <i className="fa fa-fw fa-phone-square fa-fw" />{" "}
                          <strong>{formatPhone(item.uri)}</strong>
                          <br />
                          <small>
                            {moment(item.start).format("MM/DD hh:mm:ss a")}
                          </small>
                        </div>
                        <div className="pull-right text-right">
                          <em>{item.clid}</em>
                          <br />
                          {callLength}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Modal placeholder for errors could be added similarly */}
      </div>

      {/* audio elements */}
      <audio id="ringtone" ref={ringtoneRef} src="/sounds/incoming.mp3" loop />
      <audio
        id="ringbacktone"
        ref={ringbackRef}
        src="/sounds/outgoing.mp3"
        loop
      />
      <audio id="dtmfTone" ref={dtmfRef} src="/sounds/dtmf.mp3" />
      <audio id="audioRemote" ref={audioRemoteRef} />
    </div>
  );
}
