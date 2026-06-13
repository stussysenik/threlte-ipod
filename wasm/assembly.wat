;; assembly.wat — the motion core of the exploded-view assembly.
;;
;; A semi-implicit (symplectic) Euler spring integrator. Every part of the iPod
;; owns a (position, velocity, target) triple in linear memory; one call advances
;; the whole field by `dt` toward its targets under a damped spring:
;;
;;     a = k·(target − pos) − c·vel        (Hooke + viscous damping)
;;     vel += a·dt                         (integrate velocity first …)
;;     pos += vel·dt                       (… then position — symplectic, stable)
;;
;; Doing the per-frame physics here (not in JS) keeps the hot loop branch-free and
;; allocation-free: the renderer hands us a frame delta, we mutate the field in
;; place, and Three reads the positions straight back out of the same buffer.
;;
;; Memory layout (f32, tightly packed, base pointers passed by the host):
;;     [ pos_0 … pos_{n-1} ][ vel_0 … vel_{n-1} ][ tgt_0 … tgt_{n-1} ]
(module
  (memory (export "memory") 1)

  ;; integrate(pos, vel, tgt, n, k, c, dt)
  ;; pos/vel/tgt are byte offsets into linear memory; n is the part count.
  (func (export "integrate")
    (param $pos i32) (param $vel i32) (param $tgt i32) (param $n i32)
    (param $k f32) (param $c f32) (param $dt f32)
    (local $i i32)
    (local $o i32)
    (local $p f32) (local $v f32) (local $t f32) (local $a f32)

    (block $done
      (br_if $done (i32.eqz (local.get $n)))
      (loop $L
        (local.set $o (i32.mul (local.get $i) (i32.const 4)))

        (local.set $p (f32.load (i32.add (local.get $pos) (local.get $o))))
        (local.set $v (f32.load (i32.add (local.get $vel) (local.get $o))))
        (local.set $t (f32.load (i32.add (local.get $tgt) (local.get $o))))

        ;; a = k·(t − p) − c·v
        (local.set $a
          (f32.sub
            (f32.mul (local.get $k) (f32.sub (local.get $t) (local.get $p)))
            (f32.mul (local.get $c) (local.get $v))))

        ;; v += a·dt ; p += v·dt
        (local.set $v (f32.add (local.get $v) (f32.mul (local.get $a) (local.get $dt))))
        (local.set $p (f32.add (local.get $p) (f32.mul (local.get $v) (local.get $dt))))

        (f32.store (i32.add (local.get $vel) (local.get $o)) (local.get $v))
        (f32.store (i32.add (local.get $pos) (local.get $o)) (local.get $p))

        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br_if $L (i32.lt_u (local.get $i) (local.get $n)))
      )
    )
  )
)
