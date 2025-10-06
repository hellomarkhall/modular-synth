(module
  (memory (export "memory") 1)
  (global $x (mut f32) (f32.const 0.1))
  (global $y (mut f32) (f32.const 0.0))
  (global $outptr (mut i32) (i32.const 0))

  (func (export "_get_output_buffer_ptr") (result i32)
    global.get $outptr)

  (func (export "_process")
    (param $outPtr i32) (param $frames i32)
    (param $sigma f32) (param $rho f32) (param $beta f32)
    (param $rate f32) (param $gain f32) (param $sampleRate f32)
    (local $ptr i32) (local $i i32) (local $iters i32) (local $k i32)
    (local $xi f32) (local $yi f32) (local $t f32) (local $absx f32) (local $v f32)

    local.get $outPtr
    i32.eqz
    if
      global.get $outptr
      local.set $ptr
    else
      local.get $outPtr
      local.set $ptr
    end

    local.get $rate
    f32.const 5
    f32.mul
    i32.trunc_f32_s
    i32.const 1
    i32.add
    local.set $iters

    i32.const 0
    local.set $i
    block $break
      loop $frame
        global.get $x
        local.set $xi
        global.get $y
        local.set $yi

        local.get $iters
        local.set $k
        loop $iter
          local.get $yi
          local.set $t

          local.get $rho
          local.get $xi
          f32.mul
          local.set $yi

          f32.const 1
          local.get $sigma
          local.get $xi
          local.get $xi
          f32.mul
          f32.mul
          f32.sub
          local.get $t
          f32.add
          local.set $xi

          local.get $k
          i32.const 1
          i32.sub
          local.tee $k
          i32.const 0
          i32.gt_s
          br_if $iter
        end

        local.get $xi
        global.set $x
        local.get $yi
        global.set $y

        local.get $xi
        local.set $v
        local.get $v
        f32.abs
        local.set $absx
        f32.const 1
        local.get $absx
        f32.add
        local.get $v
        f32.div
        local.set $v

        local.get $v
        local.get $gain
        f32.mul
        local.set $v

        local.get $ptr
        local.get $i
        i32.const 2
        i32.shl
        i32.add
        local.get $v
        f32.store

        local.get $i
        i32.const 1
        i32.add
        local.set $i

        local.get $i
        local.get $frames
        i32.lt_s
        br_if $frame
      end
    end
  )
)
